const MissingPerson = require('../models/MissingPerson');
const axios = require('axios');
const fs = require('fs');

// @desc    Report a missing person
// @route   POST /api/missing
// @access  Private
const reportMissingPerson = async (req, res) => {
    try {
        const {
            reportType, reporterType, name, guardianName, age, gender, lastSeenLocation, lastSeenDate,
            physicalDescription, bloodGroup, identifyingMarks, clothing,
            languageSpoken, mentalCondition, physicalDisability
        } = req.body;

        // Backend False Case Prevention: Reject future dates (Allow today's data)
        if (lastSeenDate) {
            const todayStr = new Date().toISOString().split('T')[0];
            if (lastSeenDate > todayStr) {
                return res.status(400).json({ message: 'False Case Alert: The date provided cannot be in the future.' });
            }
        }

        // Backend Duplicate Case Prevention: Strictly don't allow duplicate missing person more than two
        if (name && gender) {
            const duplicateCount = await MissingPerson.countDocuments({
                name: { $regex: new RegExp(`^${name.trim()}$`, 'i') },
                gender: gender
            });
            if (duplicateCount >= 2) {
                return res.status(400).json({ message: 'Duplicate Alert: Cannot file more than two reports for the same person.' });
            }
        }

        let imagePaths = [];

        if (req.files && req.files['images']) {
            // Save local paths for testing without cloud
            imagePaths = req.files['images'].map(file => `/uploads/${file.filename}`);
        }

        // Try to get face embeddings if AI service is running and we have an image
        let faceEmbeddings = [];
        if (imagePaths.length > 0) {
            try {
                const fullImagePath = req.files['images'][0].path;
                console.log(`Sending image to AI Service: ${fullImagePath}`);
                // NOTE: In a real system we'd send the image file directly via form-data
                // Here we'll send the local path and let the AI service read it if running locally
                const aiResponse = await axios.post(`${process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000'}/extract-face`, {
                    image_path: fullImagePath
                }).catch(err => console.log('AI Service not running or failed, proceeding without embeddings.'));

                if (aiResponse && aiResponse.data && aiResponse.data.embeddings) {
                    faceEmbeddings = aiResponse.data.embeddings;
                }
            } catch (err) {
                console.error('Error contacting AI Service:', err.message);
            }
        }

        // Try to get iris embeddings if an iris image was uploaded (Optional)
        let irisEmbeddings = [];
        if (req.files && req.files['irisImage']) {
            try {
                const fullIrisPath = req.files['irisImage'][0].path;
                console.log(`Sending iris image to AI Service: ${fullIrisPath}`);
                const aiResponse = await axios.post(`${process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000'}/extract-iris`, {
                    image_path: fullIrisPath
                }).catch(err => console.log('AI Service failed to extract iris.'));

                if (aiResponse && aiResponse.data && aiResponse.data.embeddings) {
                    irisEmbeddings = aiResponse.data.embeddings;
                }
            } catch (err) {
                console.error('Error contacting AI Service for Iris:', err.message);
            }
        }

        const newReport = await MissingPerson.create({
            reporterId: req.user._id,
            reportType: reportType || 'Seeker',
            status: reportType === 'PreRegistration' ? 'Safe' : 'Missing',
            reporterType: reporterType || 'Family',
            name,
            guardianName,
            age: parseInt(age),
            gender,
            lastSeenLocation,
            lastSeenDate,
            physicalDescription,
            bloodGroup,
            identifyingMarks,
            clothing,
            languageSpoken,
            mentalCondition,
            physicalDisability,
            images: imagePaths,
            faceEmbeddings,
            irisEmbeddings
        });

        let autoMatchFound = false;
        let matchedPersonId = null;

        // ==============================================
        // AUTOMATIC MULTIMODAL BACKGROUND MATCHING (SCORE LEVEL FUSION)
        // ==============================================
        if ((faceEmbeddings && faceEmbeddings.length > 0) || (irisEmbeddings && irisEmbeddings.length > 0)) {
            try {
                // Fetch all active records (Missing or Pre-Registered Safe) that have facial or iris vectors
                const existingRecords = await MissingPerson.find({
                    _id: { $ne: newReport._id },
                    status: { $in: ['Missing', 'Safe'] },
                    $or: [
                        { faceEmbeddings: { $exists: true, $not: { $size: 0 } } },
                        { irisEmbeddings: { $exists: true, $not: { $size: 0 } } }
                    ]
                }).select('_id faceEmbeddings irisEmbeddings');

                if (existingRecords.length > 0) {
                    const faceScoresMap = {};
                    const irisScoresMap = {};
                    const featureFusedScoresMap = {};

                    // 1. Collect all individual Face Similarity Scores
                    if (faceEmbeddings && faceEmbeddings.length > 0) {
                        const db_face_embeddings = existingRecords.filter(r => r.faceEmbeddings && r.faceEmbeddings.length > 0).map(record => ({
                            id: record._id.toString(),
                            embeddings: record.faceEmbeddings
                        }));
                        if (db_face_embeddings.length > 0) {
                            const matchResponse = await axios.post(`${process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000'}/match-faces`, {
                                target_embedding: faceEmbeddings,
                                db_embeddings: db_face_embeddings
                            });
                            if (matchResponse.data && matchResponse.data.matches) {
                                matchResponse.data.matches.forEach(m => {
                                    faceScoresMap[m.id] = m.score;
                                });
                            }
                        }
                    }

                    // 2. Collect all individual Iris Similarity Scores
                    if (irisEmbeddings && irisEmbeddings.length > 0) {
                        const db_iris_embeddings = existingRecords.filter(r => r.irisEmbeddings && r.irisEmbeddings.length > 0).map(record => ({
                            id: record._id.toString(),
                            embeddings: record.irisEmbeddings
                        }));
                        if (db_iris_embeddings.length > 0) {
                            // Reuse /match-faces endpoint because it generically calculates Cosine Similarity for any 1D Vector
                            const matchResponse = await axios.post(`${process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000'}/match-faces`, {
                                target_embedding: irisEmbeddings,
                                db_embeddings: db_iris_embeddings
                            });
                            if (matchResponse.data && matchResponse.data.matches) {
                                matchResponse.data.matches.forEach(m => {
                                    irisScoresMap[m.id] = m.score;
                                });
                            }
                        }
                    }

                    // 3. Collect Feature Level Fusion Scores (Concatenated Vectors)
                    if (faceEmbeddings && faceEmbeddings.length > 0 && irisEmbeddings && irisEmbeddings.length > 0) {
                        // Target has both! Let's build the concatenated feature vector (e.g. 512 + 256 = 768 length)
                        const targetFeatureVector = [...faceEmbeddings, ...irisEmbeddings];

                        // Find DB records that also have both
                        const db_hybrid_embeddings = existingRecords
                            .filter(r => r.faceEmbeddings && r.faceEmbeddings.length > 0 && r.irisEmbeddings && r.irisEmbeddings.length > 0)
                            .map(record => ({
                                id: record._id.toString(),
                                embeddings: [...record.faceEmbeddings, ...record.irisEmbeddings] // Feature Level Fusion!
                            }));

                        if (db_hybrid_embeddings.length > 0) {
                            const matchResponse = await axios.post(`${process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000'}/match-faces`, {
                                target_embedding: targetFeatureVector,
                                db_embeddings: db_hybrid_embeddings
                            });
                            if (matchResponse.data && matchResponse.data.matches) {
                                matchResponse.data.matches.forEach(m => {
                                    featureFusedScoresMap[m.id] = m.score;
                                });
                            }
                        }
                    }

                    // 4. HYBRID FUSION CALCULATION (Feature + Score Level)
                    let bestMatch = { id: null, finalScore: 0, type: 'None' };

                    for (const record of existingRecords) {
                        const id = record._id.toString();
                        const fScore = faceScoresMap[id] || 0;
                        const iScore = irisScoresMap[id] || 0;
                        const ffScore = featureFusedScoresMap[id] || 0;

                        let currentScore = 0;
                        let currentType = 'None';

                        if (fScore > 0 && iScore > 0 && ffScore > 0) {
                            // HYBRID FUSION MODE: Record has both modalities! 
                            // 1. Calculate Score Level Fusion (60% Face, 40% Iris)
                            const scoreFused = (0.6 * fScore) + (0.4 * iScore);
                            // 2. Average with Feature Level Fusion (Cosine Sim of concatenated vector)
                            currentScore = (ffScore + scoreFused) / 2;
                            currentType = 'Hybrid Fusion (Feature Level + Score Level)';

                            // Hybrid Threshold
                            if (currentScore > 0.75 && currentScore > bestMatch.finalScore) {
                                bestMatch = { id, finalScore: currentScore, type: currentType };
                            }
                        } else if (fScore > 0 && iScore > 0) {
                            // FALLBACK SCORE FUSION: (Should theoretically never hit if AI service was up for ffScore)
                            currentScore = (0.6 * fScore) + (0.4 * iScore);
                            currentType = 'Score Level Fusion (Face+Iris)';
                            if (currentScore > 0.75 && currentScore > bestMatch.finalScore) {
                                bestMatch = { id, finalScore: currentScore, type: currentType };
                            }
                        } else if (fScore > 0) {
                            // UNIMODAL MODE: Record only has Face Data
                            currentScore = fScore;
                            currentType = 'Face-Only';
                            if (currentScore > 0.65 && currentScore > bestMatch.finalScore) {
                                bestMatch = { id, finalScore: currentScore, type: currentType };
                            }
                        } else if (iScore > 0) {
                            // UNIMODAL MODE: Record only has Iris Data
                            currentScore = iScore;
                            currentType = 'Iris-Only';
                            if (currentScore > 0.85 && currentScore > bestMatch.finalScore) {
                                bestMatch = { id, finalScore: currentScore, type: currentType };
                            }
                        }
                    }

                    // 4. Trigger the Match if Fusion Threshold met
                    if (bestMatch.id) {
                        autoMatchFound = true;
                        matchedPersonId = bestMatch.id;

                        // TOGGLE STATUS TO "FOUND" FOR BOTH RECORDS!
                        await MissingPerson.findByIdAndUpdate(bestMatch.id, { status: 'Found' });
                        newReport.status = 'Found';
                        await newReport.save();
                        console.log(`[AI AUTOMATCH] Triggered! Linked new report ${newReport._id} with existing ${bestMatch.id}. Method: ${bestMatch.type}, Final Score: ${bestMatch.finalScore.toFixed(4)}`);
                    }
                }
            } catch (err) {
                console.error('AI Auto-Matching Sequence Failed:', err.message);
            }
        }

        res.status(201).json({
            report: newReport,
            autoMatchFound,
            matchedPersonId,
            aiWarning: (imagePaths.length > 0 && (!faceEmbeddings || faceEmbeddings.length === 0)) ? "Face could not be detected in the provided image. The report was saved, but AI auto-matching will not work for this record." : null
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get all missing persons
// @route   GET /api/missing
// @access  Public
const getMissingPersons = async (req, res) => {
    try {
        // Find missing persons (excluding 'Safe' pre-registered data for privacy) and populate reporter
        const persons = await MissingPerson.find({ status: { $ne: 'Safe' } })
            .populate('reporterId', 'name email role')
            .sort({ createdAt: -1 });
        res.json(persons);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get user's pre-registered family members
// @route   GET /api/missing/family
// @access  Private
const getUserFamilyMembers = async (req, res) => {
    try {
        const persons = await MissingPerson.find({
            reporterId: req.user._id,
            reportType: 'PreRegistration',
            reporterType: 'Family'
        }).sort({ createdAt: -1 });
        res.json(persons);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get missing person by ID
// @route   GET /api/missing/:id
// @access  Public
const getMissingPersonById = async (req, res) => {
    try {
        const person = await MissingPerson.findById(req.params.id)
            .populate('reporterId', 'name email organization');

        if (person) {
            // Privacy Control: Do not expose pre-registered (Safe) family members to public direct links
            if (person.status === 'Safe') {
                return res.status(403).json({ message: 'Privacy Protected: Pre-registered family member data is private.' });
            }
            res.json(person);
        } else {
            res.status(404).json({ message: 'Missing person not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
}

// @desc    Update report status (Admin/Police or Owner)
// @route   PUT /api/missing/:id/status
// @access  Private
const updateReportStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const person = await MissingPerson.findById(req.params.id);

        if (!person) {
            return res.status(404).json({ message: 'Report not found' });
        }

        // Ensure only the owner or an admin/police can update the status
        if (person.reporterId.toString() !== req.user._id.toString() && req.user.role !== 'Admin' && req.user.role !== 'Police') {
            return res.status(401).json({ message: 'Not authorized to update this status' });
        }

        person.status = status;
        const updatedPerson = await person.save();
        res.json(updatedPerson);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete a missing person report
// @route   DELETE /api/missing/:id
// @access  Private
const deleteReport = async (req, res) => {
    try {
        const person = await MissingPerson.findById(req.params.id);

        if (!person) {
            return res.status(404).json({ message: 'Report not found' });
        }

        // Ensure only the owner or an admin/police can delete the report
        if (person.reporterId.toString() !== req.user._id.toString() && req.user.role !== 'Admin' && req.user.role !== 'Police') {
            return res.status(401).json({ message: 'Not authorized to delete this profile' });
        }

        await person.deleteOne();
        res.json({ message: 'Report removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    reportMissingPerson,
    getMissingPersons,
    getUserFamilyMembers,
    getMissingPersonById,
    updateReportStatus,
    deleteReport
};
