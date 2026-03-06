// 1. FIREBASE CONFIGURATION
// Replace this with your actual Firebase Project Configuration
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// 2. DOM ELEMENTS
const quoteText = document.getElementById('quote-text');
const quoteAuthor = document.getElementById('quote-author');
const btnNew = document.getElementById('btn-new');
const btnDelete = document.getElementById('btn-delete');
const btnToggleForm = document.getElementById('btn-toggle-form');
const quoteForm = document.getElementById('quote-form');
const quoteList = document.getElementById('quote-list');
const inputText = document.getElementById('input-text');
const inputAuthor = document.getElementById('input-author');

// 3. FUNCTIONS

// Fetch a random quote from Firestore
async function getQuote() {
    try {
        // We fetch all quotes and pick one randomly in JS
        // For production with thousands of quotes, use a specific random ID strategy
        const snapshot = await db.collection('quotes').get();
        
        if (snapshot.empty) {
            quoteText.innerText = "No quotes found. Add one!";
            quoteAuthor.innerText = "";
            return;
        }

        const quotes = [];
        snapshot.forEach(doc => {
            quotes.push(doc.data());
        });

        // Pick random index
        const randomIndex = Math.floor(Math.random() * quotes.length);
        const randomQuote = quotes[randomIndex];

        // Update UI
        quoteText.innerText = `"${randomQuote.text}"`;
        quoteAuthor.innerText = `- ${randomQuote.author}`;

    } catch (error) {
        console.error("Error fetching quote:", error);
        quoteText.innerText = "Error loading quote.";
    }
}

// Add a new quote to Firestore
async function addQuote(e) {
    e.preventDefault();
    
    const text = inputText.value;
    const author = inputAuthor.value;

    if(text && author) {
        try {
            await db.collection('quotes').add({
                text: text,
                author: author,
                timestamp: firebase.firestore.FieldValue.serverTimestamp()
            });

            // Reset form and UI
            inputText.value = '';
            inputAuthor.value = '';
            quoteForm.classList.add('hidden');
            btnToggleForm.innerText = "Add Your Quote";
            
            // Refresh list and show new quote
            getQuote();
            getRecentQuotes();
            
        } catch (error) {
            console.error("Error adding quote: ", error);
            alert("Failed to add quote");
        }
    }
}

// Delete the currently displayed quote
async function deleteQuote() {
    const currentText = quoteText.innerText;
    const currentAuthor = quoteAuthor.innerText;

    if(confirm("Are you sure you want to delete this quote from the database?")) {
        try {
            // Find the document ID to delete
            const snapshot = await db.collection('quotes').where('text', '==', currentText).get();
            
            if(!snapshot.empty) {
                const docId = snapshot.docs[0].id;
                await db.collection('quotes').doc(docId).delete();
                alert("Quote deleted!");
                getQuote(); // Load a new one
                getRecentQuotes(); // Update list
            }
        } catch (error) {
            console.error("Error deleting:", error);
        }
    }
}

// Render the list of recent quotes
async function getRecentQuotes() {
    quoteList.innerHTML = ""; // Clear list
    
    try {
        // Get last 5 quotes ordered by timestamp
        const snapshot = await db.collection('quotes')
            .orderBy('timestamp', 'desc')
            .limit(5)
            .get();

        snapshot.forEach(doc => {
            const data = doc.data();
            const li = document.createElement('li');
            li.innerHTML = `<span>${data.text}</span> <small>${data.author}</small>`;
            quoteList.appendChild(li);
        });
    } catch (error) {
        console.error("Error fetching list:", error);
    }
}

// 4. EVENT LISTENERS

btnNew.addEventListener('click', getQuote);

btnToggleForm.addEventListener('click', () => {
    quoteForm.classList.toggle('hidden');
    if(quoteForm.classList.contains('hidden')) {
        btnToggleForm.innerText = "Add Your Quote";
    } else {
        btnToggleForm.innerText = "Cancel";
    }
});

quoteForm.addEventListener('submit', addQuote);

btnDelete.addEventListener('click', deleteQuote);

// 5. INITIALIZATION
// Load a quote and the list when page loads
getQuote();
getRecentQuotes();