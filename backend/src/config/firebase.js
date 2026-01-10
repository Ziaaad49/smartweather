const admin = require('firebase-admin');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '..', '..', '..', '.env') });
dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env') });

try {
  // Try to initialize with service account if path is provided in env
  if (process.env.FIREBASE_SERVICE_ACCOUNT_PATH) {
    const serviceAccount = require(path.resolve(process.env.FIREBASE_SERVICE_ACCOUNT_PATH));
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    console.log('Firebase Admin initialized with service account');
  } else {
    // Fallback to default application credentials (good for cloud run / google env)
    // or just initialize without credential (might fail verifyIdToken locally if not authenticated via gcloud)
    const projectId = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID;
    
    if (projectId) {
      admin.initializeApp({
        projectId: projectId
      });
      console.log(`Firebase Admin initialized with projectId: ${projectId}`);
    } else {
      admin.initializeApp();
      console.log('Firebase Admin initialized with default credentials (no explicit projectId)');
    }
  }
} catch (error) {
  if (!admin.apps.length) {
    console.error('Firebase Admin initialization failed:', error);
  }
}

module.exports = admin;
