import { Client, Databases, Query, ID } from 'appwrite';

// ─── Appwrite config (set these in your .env.local) ───────────────────────────
const PROJECT_ID  = import.meta.env.VITE_APPWRITE_PROJECT_ID;
const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const COLLECTION_ID = import.meta.env.VITE_APPWRITE_COLLECTION_ID;

const client = new Client()
  .setEndpoint('https://cloud.appwrite.io/v1')
  .setProject(PROJECT_ID);

const databases = new Databases(client);

/**
 * Called each time a user searches for a movie.
 * – If the search term already exists → increment count by 1.
 * – Otherwise → create a new document with count = 1.
 *
 * @param {string} searchTerm  – The text the user searched for
 * @param {object} movie       – The top result returned by TMDB
 */
export async function updateSearchCount(searchTerm, movie) {
  try {
    const result = await databases.listDocuments(DATABASE_ID, COLLECTION_ID, [
      Query.equal('search_term', searchTerm),
    ]);

    if (result.documents.length > 0) {
      const doc = result.documents[0];
      await databases.updateDocument(DATABASE_ID, COLLECTION_ID, doc.$id, {
        count: doc.count + 1,
      });
    } else {
      await databases.createDocument(DATABASE_ID, COLLECTION_ID, ID.unique(), {
        search_term: searchTerm,
        count: 1,
        movie_id: movie.id,
        poster_url: movie.poster_path
          ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
          : '/no-movie.png',
      });
    }
  } catch (error) {
    console.error('Appwrite updateSearchCount error:', error);
  }
}

/**
 * Fetch the top 5 trending movies ordered by search count (descending).
 *
 * @returns {Promise<Array>} Array of Appwrite documents
 */
export async function getTrendingMovies() {
  try {
    const result = await databases.listDocuments(DATABASE_ID, COLLECTION_ID, [
      Query.limit(5),
      Query.orderDesc('count'),
    ]);
    return result.documents;
  } catch (error) {
    console.error('Appwrite getTrendingMovies error:', error);
    return [];
  }
}
