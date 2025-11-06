import admin from 'firebase-admin';
import { logger } from '../shared/utils/logger.js';

let firebaseApp;

try {
  // Parse service account credentials from environment variables
  const serviceAccount = {
    type: 'service_account',
    project_id: process.env.FIREBASE_PROJECT_ID,
    private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
    private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    client_email: process.env.FIREBASE_CLIENT_EMAIL,
    client_id: process.env.FIREBASE_CLIENT_ID,
    auth_uri: 'https://accounts.google.com/o/oauth2/auth',
    token_uri: 'https://oauth2.googleapis.com/token',
    auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
    client_x509_cert_url: `https://www.googleapis.com/robot/v1/metadata/x509/${encodeURIComponent(process.env.FIREBASE_CLIENT_EMAIL)}`,
  };

  // Initialize Firebase Admin
  firebaseApp = admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });

  logger.info('Firebase Admin SDK initialized successfully');
} catch (error) {
  logger.error('Firebase Admin SDK initialization failed:', error);
  throw error;
}

// Get messaging instance
const messaging = firebaseApp.messaging();

// Send push notification helper
export const sendPushNotification = async (token, notification, data = {}) => {
  try {
    const message = {
      token,
      notification: {
        title: notification.title,
        body: notification.body,
      },
      data,
      android: {
        notification: {
          sound: 'default',
          priority: 'high',
        },
      },
      apns: {
        payload: {
          aps: {
            sound: 'default',
            contentAvailable: true,
          },
        },
      },
    };

    const response = await messaging.send(message);
    logger.info(`Push notification sent successfully: ${response}`);
    return response;
  } catch (error) {
    logger.error('Push notification failed:', error);
    throw error;
  }
};

// Send multicast notification to multiple tokens
export const sendMulticastNotification = async (tokens, notification, data = {}) => {
  try {
    const message = {
      tokens,
      notification: {
        title: notification.title,
        body: notification.body,
      },
      data,
      android: {
        notification: {
          sound: 'default',
          priority: 'high',
        },
      },
      apns: {
        payload: {
          aps: {
            sound: 'default',
            contentAvailable: true,
          },
        },
      },
    };

    const response = await messaging.sendMulticast(message);
    logger.info(`Multicast notification sent: ${response.successCount} success, ${response.failureCount} failed`);
    return response;
  } catch (error) {
    logger.error('Multicast notification failed:', error);
    throw error;
  }
};

// Subscribe to topic
export const subscribeToTopic = async (tokens, topic) => {
  try {
    const response = await messaging.subscribeToTopic(tokens, topic);
    logger.info(`Subscribed ${response.successCount} tokens to topic: ${topic}`);
    return response;
  } catch (error) {
    logger.error('Topic subscription failed:', error);
    throw error;
  }
};

// Unsubscribe from topic
export const unsubscribeFromTopic = async (tokens, topic) => {
  try {
    const response = await messaging.unsubscribeFromTopic(tokens, topic);
    logger.info(`Unsubscribed ${response.successCount} tokens from topic: ${topic}`);
    return response;
  } catch (error) {
    logger.error('Topic unsubscription failed:', error);
    throw error;
  }
};

// Send topic notification
export const sendTopicNotification = async (topic, notification, data = {}) => {
  try {
    const message = {
      topic,
      notification: {
        title: notification.title,
        body: notification.body,
      },
      data,
      android: {
        notification: {
          sound: 'default',
          priority: 'high',
        },
      },
      apns: {
        payload: {
          aps: {
            sound: 'default',
            contentAvailable: true,
          },
        },
      },
    };

    const response = await messaging.send(message);
    logger.info(`Topic notification sent: ${topic}`);
    return response;
  } catch (error) {
    logger.error('Topic notification failed:', error);
    throw error;
  }
};

export { messaging, firebaseApp };