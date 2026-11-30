import firestore from '@react-native-firebase/firestore';

/**
 * Sends a notification document to the Firestore 'notifications' collection.
 * Any screen listening to this collection will receive real-time updates.
 */
export const sendNotification = async (
  userId: string,
  title: string,
  body: string,
  type: string,
  data?: Record<string, any>,
): Promise<void> => {
  try {
    await firestore().collection('notifications').add({
      user_id: userId,
      title,
      body,
      type,
      read: false,
      data: data || {},
      created_at: firestore.FieldValue.serverTimestamp(),
    });
  } catch (e: any) {
    console.warn('sendNotification error:', e.message);
  }
};
