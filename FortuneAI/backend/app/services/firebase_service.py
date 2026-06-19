import firebase_admin
from firebase_admin import credentials, firestore
from datetime import datetime
import logging
from app.config.settings import settings
import json

logger = logging.getLogger(__name__)


class FirebaseService:
    """Service for interacting with Firebase Firestore."""
    
    _db = None
    
    @classmethod
    def get_db(cls):
        """Get or initialize Firestore database connection."""
        if cls._db is None:
            try:
                # Parse the service-account JSON from the environment variable.
                service_account_json = json.loads(settings.FIREBASE_SERVICE_ACCOUNT_JSON)
                cred = credentials.Certificate(service_account_json)

                # Initialize Firebase Admin (only once per process).
                if not firebase_admin._apps:
                    firebase_admin.initialize_app(cred)
                    logger.info("Firebase Admin initialized")

                cls._db = firestore.client()
            except Exception as e:
                logger.error(f"Failed to initialize Firebase: {str(e)}")
                raise

        return cls._db
    
    @staticmethod
    def save_fortune(name: str, date_of_birth: str, question: str, response: dict,
                     uid: str = None) -> str:
        """
        Save fortune record to Firestore.

        Args:
            name: User's name
            date_of_birth: User's date of birth
            question: User's question
            response: Fortune response data
            uid: Firebase UID of the authenticated user (None for anonymous)

        Returns:
            Document ID of the saved record
        """
        try:
            db = FirebaseService.get_db()

            doc_data = {
                "name": name,
                "date_of_birth": date_of_birth,
                "question": question,
                "response": response,
                "uid": uid,
                "created_at": datetime.utcnow(),
            }

            _, doc_ref = db.collection("fortunes").add(doc_data)
            doc_id = doc_ref.id

            logger.info(f"Fortune saved with ID: {doc_id}")
            return doc_id

        except Exception as e:
            logger.error(f"Error saving fortune to Firestore: {str(e)}")
            raise
    
    @staticmethod
    def get_history(limit: int = 10, offset: int = 0, uid: str = None) -> list:
        """
        Get fortune history from Firestore.

        Args:
            limit: Number of records to fetch
            offset: Starting offset for pagination
            uid: If provided, only return fortunes belonging to this user

        Returns:
            List of history items
        """
        try:
            db = FirebaseService.get_db()
            collection = db.collection("fortunes")

            if uid:
                # Filter to this user's fortunes. We sort & paginate in Python to
                # avoid requiring a composite (uid + created_at) Firestore index.
                docs = collection.where("uid", "==", uid).stream()
                rows = [
                    {
                        "id": doc.id,
                        "name": (data := doc.to_dict()).get("name", ""),
                        "date_of_birth": data.get("date_of_birth", ""),
                        "question": data.get("question", ""),
                        "created_at": data.get("created_at", ""),
                    }
                    for doc in docs
                ]
                rows.sort(
                    key=lambda r: r["created_at"].timestamp()
                    if isinstance(r["created_at"], datetime) else 0.0,
                    reverse=True,
                )
                return rows[offset:offset + limit]

            query = collection.order_by(
                "created_at", direction=firestore.Query.DESCENDING
            ).offset(offset).limit(limit)

            docs = query.stream()

            history = []
            for doc in docs:
                data = doc.to_dict()
                history.append({
                    "id": doc.id,
                    "name": data.get("name", ""),
                    "date_of_birth": data.get("date_of_birth", ""),
                    "question": data.get("question", ""),
                    "created_at": data.get("created_at", ""),
                })

            return history

        except Exception as e:
            logger.error(f"Error fetching history from Firestore: {str(e)}")
            raise
    
    @staticmethod
    def get_fortune_detail(doc_id: str, uid: str = None) -> dict:
        """
        Get fortune detail from Firestore.

        Args:
            doc_id: Document ID
            uid: If provided, the fortune must belong to this user

        Returns:
            Fortune detail
        """
        try:
            db = FirebaseService.get_db()

            doc = db.collection("fortunes").document(doc_id).get()

            if not doc.exists:
                raise ValueError("Fortune not found")

            data = doc.to_dict()

            # Enforce ownership: treat someone else's fortune as "not found".
            if uid is not None and data.get("uid") != uid:
                raise ValueError("Fortune not found")

            return {
                "id": doc_id,
                "name": data.get("name", ""),
                "date_of_birth": data.get("date_of_birth", ""),
                "question": data.get("question", ""),
                "response": data.get("response", {}),
                "created_at": data.get("created_at", ""),
            }
            
        except Exception as e:
            logger.error(f"Error fetching fortune detail from Firestore: {str(e)}")
            raise
