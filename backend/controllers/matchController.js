const MatchReport = require('../models/MatchReport');
const MissingPerson = require('../models/MissingPerson');
const axios = require('axios');
const fs = require('fs');

// @desc    Upload image to search for match
// @route   POST /api/match
// @access  Public
const searchMatch = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'Please upload an image to search' });
        }

        const imagePath = `/uploads/${req.file.filename}`;
        const fullImagePath = req.file.path;
        
        // 1. Get embeddings for the uploaded image from AI Service
        let uploadedEmbeddings = [];
        try {
            console.log(`Sending search image to AI Service: ${fullImagePath}`);
            const aiResponse = await axios.post(`${process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000'}/extract-face`, {
                image_path: fullImagePath
            });
            
            if (aiResponse && aiResponse.data && aiResponse.data.embeddings) {
                uploadedEmbeddings = aiResponse.data.embeddings;
            } else {
                 return res.status(400).json({ message: 'Could not detect face in image' });
            }
        } catch (err) {
            console.error('Error contacting AI Service:', err.message);
            return res.status(503).json({ message: 'AI Service is currently unavailable' });
        }

        // 2. Fetch all missing persons that have embeddings. Also include 'Safe' (pre-registered) so we can find them if they go missing
        const missingPersons = await MissingPerson.find({ 
            status: { $in: ['Missing', 'Safe'] },
            faceEmbeddings: { $exists: true, $not: { $size: 0 } }
        });

        if (missingPersons.length === 0) {
            return res.json({ matches: [], message: 'No biometric records available in the database to search against.' });
        }

        // Prepare data for AI matching service
        const dbEmbeddings = missingPersons.map(mp => ({
            id: mp._id.toString(),
            embeddings: mp.faceEmbeddings
        }));

        // 3. Send to AI service to calculate cosine similarity and get ranked matches
        let matches = [];
        try {
            const matchResponse = await axios.post(`${process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000'}/match-faces`, {
                target_embedding: uploadedEmbeddings,
                db_embeddings: dbEmbeddings
            });

            if (matchResponse && matchResponse.data && matchResponse.data.matches) {
                matches = matchResponse.data.matches; // Array of { id, score }
            }
        } catch (err) {
             console.error('Error contacting AI matching Service:', err.message);
             return res.status(503).json({ message: 'AI Matching Service is unavailable' });
        }

        // 4. Enrich match results with Missing Person data
        const enrichedMatches = [];
        for (let match of matches) {
             // Only include matches with confidence > 60% (0.6)
             if (match.score > 0.6) {
                 const personInfo = await MissingPerson.findById(match.id).populate('reporterId', 'name email');
                 if (personInfo) {
                     enrichedMatches.push({
                         person: personInfo,
                         confidenceScore: (match.score * 100).toFixed(2), // Convert to percentage
                         uploadedImage: imagePath
                     });
                 }
             }
        }

        // Sort by highest confidence
        enrichedMatches.sort((a, b) => b.confidenceScore - a.confidenceScore);

        res.json({
            matches: enrichedMatches,
            uploadedImage: imagePath
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Submit a confirmed match report
// @route   POST /api/match/report
// @access  Public
const submitReport = async (req, res) => {
    try {
        const { matchedPersonId, confidenceScore, location, reporterContact, uploadedImage } = req.body;

        const report = await MatchReport.create({
            reporterId: req.user ? req.user._id : null,
            matchedPersonId,
            confidenceScore,
            location,
            reporterContact,
            uploadedImage
        });

        // Automatically update the missing person's status in the db
        if (matchedPersonId) {
            await MissingPerson.findByIdAndUpdate(matchedPersonId, { status: 'Found' });
        }

        res.status(201).json({ message: 'Report submitted successfully', report });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    searchMatch,
    submitReport
};
