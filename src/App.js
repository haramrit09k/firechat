import { useEffect, useRef, useState } from 'react';
import './App.css';

//Firebase SDK (v9 modular API)
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, query, orderBy, limitToLast, addDoc, serverTimestamp } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { getAnalytics, isSupported } from 'firebase/analytics';

//Firebase hooks
import { useAuthState } from 'react-firebase-hooks/auth';
import { useCollectionData } from 'react-firebase-hooks/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBXd7523HIVZ9hxKx9JgCKcc8jIfjeZntg",
  authDomain: "firechat-632f3.firebaseapp.com",
  projectId: "firechat-632f3",
  storageBucket: "firechat-632f3.appspot.com",
  messagingSenderId: "746864000934",
  appId: "1:746864000934:web:1f137824fddaf6df875967",
  measurementId: "G-ED709XQXL3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const firestore = getFirestore(app);

// Analytics only works in real browsers (not in tests / unsupported envs)
isSupported().then((supported) => {
  if (supported) getAnalytics(app);
});

// Must match the limit in firestore.rules, which is what actually enforces it
const MAX_MESSAGE_LENGTH = 500;

function App() {
  const [user] = useAuthState(auth);

  return (
    <div className="App">
      <header className="App-header">
        <h1>🥭 MangoChat</h1>
        {user && <button onClick={() => signOut(auth)}>Sign out</button>}
      </header>

      <section className="App-body">
        {user ? <ChatRoom user={user} /> : <SignIn />}
      </section>
    </div>
  );
}

function SignIn() {
  const [error, setError] = useState(null);

  const signInWithGoogle = () => {
    setError(null);
    signInWithPopup(auth, new GoogleAuthProvider()).catch((e) => {
      console.error(e);
      if (e.code !== 'auth/popup-closed-by-user') setError(e.message);
    });
  };

  return (
    <div className="sign-in">
      <button onClick={signInWithGoogle}>Sign in with Google</button>
      {error && <p className="error" role="alert">Sign-in failed: {error}</p>}
    </div>
  );
}

function ChatRoom({ user }) {
  const messagesRef = collection(firestore, 'messages');
  const messagesQuery = query(messagesRef, orderBy('createdAt'), limitToLast(25));
  const [messages] = useCollectionData(messagesQuery);

  const [formValue, setFormValue] = useState('');
  const [sendError, setSendError] = useState(null);
  const bottom = useRef(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    const text = formValue.trim();
    if (!text) return;

    setFormValue('');
    setSendError(null);
    try {
      await addDoc(messagesRef, {
        text,
        createdAt: serverTimestamp(),
        uid: user.uid,
        photoURL: user.photoURL,
        displayName: user.displayName,
      });
    } catch (err) {
      // The server (Firestore security rules) said no: give the text back and say why
      setFormValue(text);
      setSendError(err.code === 'permission-denied'
        ? `the server rejected it (messages must be 1–${MAX_MESSAGE_LENGTH} characters)`
        : err.message);
    }
  };

  return (
    <>
      <main className="messages">
        {messages && messages.map((msg, i) => <ChatMessage key={i} message={msg} isOwn={msg.uid === user.uid} />)}
        <span ref={bottom} />
      </main>

      {sendError && <p className="error send-error" role="alert">Couldn't send: {sendError}</p>}

      <form className="send-form" onSubmit={sendMessage}>
        <input value={formValue} onChange={(e) => setFormValue(e.target.value)} placeholder="Say something nice" maxLength={MAX_MESSAGE_LENGTH} />
        <button type="submit" disabled={!formValue.trim()}>Send</button>
      </form>
    </>
  );
}

function ChatMessage({ message, isOwn }) {
  const { text, photoURL, displayName, createdAt } = message;
  // createdAt is empty for a moment while the server stamps a just-sent message
  const time = createdAt?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className={`message ${isOwn ? 'sent' : 'received'}`}>
      <img src={photoURL || 'logo192.png'} alt="" referrerPolicy="no-referrer" />
      <div>
        <span className="meta">{isOwn ? 'You' : displayName || 'Anonymous'}{time && ` · ${time}`}</span>
        <p>{text}</p>
      </div>
    </div>
  );
}

export default App;
