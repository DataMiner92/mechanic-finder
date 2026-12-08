import { db } from '../firebase';
import { 
  collection, 
  addDoc, 
  serverTimestamp, 
  query, 
  orderBy, 
  onSnapshot, 
  doc, 
  updateDoc, 
  getDoc, 
  where, 
  getDocs 
} from 'firebase/firestore';

export interface Review {
  id?: string;
  mechanicId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  createdAt: any;
}

const reviewsCollection = collection(db, 'reviews');

export const addReview = async (review: Omit<Review, 'id' | 'createdAt'>) => {
  try {
    await addDoc(reviewsCollection, {
      ...review,
      createdAt: serverTimestamp()
    });
    await updateMechanicRating(review.mechanicId);
  } catch (error) {
    console.error("Error adding review: ", error);
    throw error;
  }
};

export const getReviewsForMechanic = (mechanicId: string, callback: (reviews: Review[]) => void) => {
  const q = query(reviewsCollection, where('mechanicId', '==', mechanicId), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const reviews = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Review[];
    callback(reviews);
  });
};

const updateMechanicRating = async (mechanicId: string) => {
  try {
    const mechanicDoc = await getDoc(doc(db, 'mechanics', mechanicId));
    if (!mechanicDoc.exists()) {
      console.error("Mechanic not found for rating update");
      return;
    }

    const reviewsSnapshot = await getDocs(query(reviewsCollection, where('mechanicId', '==', mechanicId)));
    const reviews = reviewsSnapshot.docs.map(doc => doc.data() as Review);

    if (reviews.length === 0) {
      await updateDoc(doc(db, 'mechanics', mechanicId), {
        rating: 0,
        reviewCount: 0
      });
      return;
    }

    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = totalRating / reviews.length;

    await updateDoc(doc(db, 'mechanics', mechanicId), {
      rating: Number(averageRating.toFixed(1)),
      reviewCount: reviews.length
    });
  } catch (error) {
    console.error("Error updating mechanic rating: ", error);
  }
};
