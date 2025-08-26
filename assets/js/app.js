// 🔥 Configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDDOMyaAy5eooEjFm_gtJJC90Ky4xqiVTQ",
  authDomain: "chat-de-ultimo-anio-9605f.firebaseapp.com",
  projectId: "chat-de-ultimo-anio-9605f",
  storageBucket: "chat-de-ultimo-anio-9605f.appspot.com",
  messagingSenderId: "652906652405",
  appId: "1:652906652405:web:d39d5ea622d5da40011bbc",
  measurementId: "G-D69VGJ8K7X"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

let displayName = null;
let currentUser = null;
let photoURL = null;

// 🎯 Elementos del DOM
const userModal = document.getElementById("user-modal");
const startChatBtn = document.getElementById("start-chat-btn");
const usernameInput = document.getElementById("username");
const avatarOptions = document.querySelectorAll(".avatar-option");

// 🖼️ Avatar seleccionado
let selectedAvatar = null;

// ✅ Verificar si hay usuario guardado
window.addEventListener("load", () => {
  const savedUser = localStorage.getItem("chatUser");

  if (savedUser) {
    const userData = JSON.parse(savedUser);
    displayName = userData.name;
    photoURL = userData.photo;
    currentUser = userData.uid;

    userModal.style.display = "none";
    document.getElementById("chat-container").style.display = "flex";
    document.getElementById("send-btn").disabled = false;

    listenForMessages();
  }
});

// 🔒 Habilitar botón si hay nombre y avatar
function checkStartReady() {
  if (usernameInput.value.trim() !== "" && selectedAvatar) {
    startChatBtn.disabled = false;
  } else {
    startChatBtn.disabled = true;
  }
}

// 🖱️ Selección de avatar
avatarOptions.forEach(img => {
  img.addEventListener("click", () => {
    avatarOptions.forEach(i => i.classList.remove("selected"));
    img.classList.add("selected");
    selectedAvatar = img.src;
    checkStartReady();
  });
});

// 📝 Detectar cambio en el nombre
usernameInput.addEventListener("input", checkStartReady);

// 🚀 Iniciar el chat
startChatBtn.addEventListener("click", () => {
  displayName = usernameInput.value.trim();
  photoURL = selectedAvatar || "default-avatar.jpg";
  currentUser = "user-" + Math.random().toString(36).substr(2, 9);

  localStorage.setItem("chatUser", JSON.stringify({
    uid: currentUser,
    name: displayName,
    photo: photoURL,
  }));

  userModal.style.display = "none";
  document.getElementById("chat-container").style.display = "flex";
  document.getElementById("send-btn").disabled = false;

  listenForMessages();
});

// 📩 Enviar mensaje
document.getElementById("send-btn").addEventListener("click", sendMessage);
document.getElementById("message-input").addEventListener("keypress", e => {
  if (e.key === "Enter") sendMessage();
});

function sendMessage() {
  const messageInput = document.getElementById("message-input");
  const text = messageInput.value.trim();

  if (text === "") return;

  db.collection("mensajes").add({
    uid: currentUser,
    name: displayName,
    photo: photoURL || "default-avatar.jpg",
    text: text,
    createAt: firebase.firestore.FieldValue.serverTimestamp()
  });

  messageInput.value = "";
}

// 📡 Escuchar mensajes en tiempo real
function listenForMessages() {
  db.collection("mensajes")
    .orderBy("createAt")
    .onSnapshot(snapshot => {
      const messages = document.getElementById("messages");
      messages.innerHTML = "";

      snapshot.forEach(doc => {
        const msg = doc.data();
        if (!msg.text || msg.text.trim() === "") return;

        const msgDiv = document.createElement("div");
        msgDiv.classList.add("message");
        msgDiv.classList.add(msg.uid === currentUser ? "mine" : "other");

        const img = document.createElement("img");
        img.src = msg.photo || "default-avatar.jpg";
        img.onerror = () => {
          img.src = "default-avatar.jpg";
        };

        const contentDiv = document.createElement("div");
        contentDiv.classList.add("message-content");

        const nameNode = document.createElement("div");
        nameNode.classList.add("message-name");
        nameNode.textContent = msg.name || "Anónimo";

        const textNode = document.createElement("div");
        textNode.textContent = msg.text;

        const timeNode = document.createElement("div");
        timeNode.classList.add("timestamp");
        if (msg.createAt?.toDate) {
          const time = msg.createAt.toDate();
          timeNode.textContent = time.toLocaleString([], { hour: '2-digit', minute: '2-digit' });
        }

        contentDiv.appendChild(nameNode);
        contentDiv.appendChild(textNode);
        contentDiv.appendChild(timeNode);

        msgDiv.appendChild(img);
        msgDiv.appendChild(contentDiv);

        messages.appendChild(msgDiv);
      });

      messages.scrollTop = messages.scrollHeight;
    });
}

// 🔓 Cerrar sesión
function logoutUser() {
  localStorage.removeItem("chatUser");
  location.reload(); // volver al modal
}

