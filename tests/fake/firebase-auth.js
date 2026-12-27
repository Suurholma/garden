const auth = { currentUser: null, authStateReady: async () => {} };
export const getAuth = () => auth; export const initializeAuth = () => auth; export const indexedDBLocalPersistence = 0, browserLocalPersistence = 0; export const signInAnonymously = async () => { auth.currentUser = { uid: 'x' }; };
