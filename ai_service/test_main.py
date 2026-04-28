from fastapi.testclient import TestClient
from main import app, cosine_similarity

client = TestClient(app)

def test_read_root():
    response = client.get("/")
    assert response.status_code == 200
    assert "running" in response.json()["message"]

def test_cosine_similarity():
    # Identical vectors should have a similarity of 1.0
    vec1 = [1.0, 2.0, 3.0]
    vec2 = [1.0, 2.0, 3.0]
    assert cosine_similarity(vec1, vec2) > 0.99
    
    # Orthogonal vectors should have a similarity of 0.0
    vec_a = [1.0, 0.0]
    vec_b = [0.0, 1.0]
    assert cosine_similarity(vec_a, vec_b) == 0.0

def test_match_faces_logic():
    # Test the API algorithm that ranks arrays
    target = [1.0, 1.0, 1.0]
    
    # db_item_1 is exact match, db_item_2 is totally different
    db = [
        {"id": "user123", "embeddings": [1.0, 1.0, 1.0]},
        {"id": "user999", "embeddings": [-1.0, -1.0, -1.0]}
    ]
    
    response = client.post("/match-faces", json={
        "target_embedding": target,
        "db_embeddings": db
    })
    
    assert response.status_code == 200
    
    matches = response.json()["matches"]
    assert len(matches) == 2
    
    # user123 should be ranked first with score ~ 1.0
    assert matches[0]["id"] == "user123"
    assert matches[0]["score"] > 0.99
    
    # user999 should be ranked last with poor score
    assert matches[1]["id"] == "user999"
    assert matches[1]["score"] < 0.0
