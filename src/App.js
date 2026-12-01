import './App.css';

//Firebase SDK (v9 modular API)
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getAnalytics, isSupported } from 'firebase/analytics';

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

function App() {
  return (
    <div className="App">
      <header className="App-header">
        
      </header>
    </div>
  );
}

export default App;
