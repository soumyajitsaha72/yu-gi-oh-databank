import { getCards } from "./api.js";

const cardContainer = document.querySelector(".cardContainer");
const sideInfoTab = document.querySelector(".sideInfoTab");
// const nothingSelected = document.querySelector(".nothingSelected");
const loadingDiv = document.createElement("div");
let currentController = null;

// Create the yu gi oh card
const createCard = (img,name,id,container) => {
    const card = document.createElement("div");
    const cardImg = document.createElement("img");
    const cardName = document.createElement("h4");
    const cardId = document.createElement("h5");

    card.classList.add("card");
    cardImg.src = img;
    cardImg.classList.add("setCardImg")
    cardName.innerText = name;
    cardId.innerText = id;

    card.appendChild(cardImg);
    card.appendChild(cardName);
    card.appendChild(cardId);

    container.appendChild(card);
}

// Function to display cards from API calls
const displayCards = (cards) => {
    for(let card of cards) {
        const cardId = card.id
        const cardName = card.name
        const cardImage = card.card_images[0]?.image_url;

        createCard(cardImage, cardName, cardId, cardContainer);
    }
}

// API - Bring Card Data
let num=20,offset=0;
let isFetching = false;
let lastFetch = 0;
const COOLDOWN = 1000; // ms to wait before allowing next fetch

const cards = await getCards(num, offset);

displayCards(cards);

// Infinite Scroll Feature
window.addEventListener("scroll", async () => {
  const nearBottom =
    window.innerHeight + window.scrollY >=
    document.documentElement.scrollHeight - 400;

    const now = Date.now();

    // Exit early if already fetching or too soon after last fetch
    if (!nearBottom || isFetching || now - lastFetch < COOLDOWN) return;
    
    lastFetch = now;

    if(isFetching === false){
        isFetching = true;
        try {
            num += 20;
            offset += 20;
            const newCards = await getCards(num, offset);
            displayCards(newCards);
        } catch (err) {
            console.error("Error fetching cards:", err);
        } finally {
            // Delay unlock slightly so DOM has time to render
            setTimeout(() => (isFetching = false), 300);
        }
    }
});

// Click listerner for cards
cardContainer.addEventListener("click", (evt) => {

    const card = evt.target.closest(".card"); // find nearest ancestor with class 'card'
    if (!card) return; // clicked outside a card

    // Remove highlight from previously selected card
    document.querySelectorAll(".card.highlightCard").forEach(c => c.classList.remove("highlightCard"));
    // Highlight the card selected
    card.classList.add("highlightCard")

    const img = card.querySelector("img").src;
    const name = card.querySelector("h4").innerText;
    const id = card.querySelector("h5").innerText;

    if(sideInfoTab) {
        sideInfoTab.replaceChildren(); // Removes all children... it removes any existing card in side tab
    }

    // Add loading indicator

    loadingDiv.classList.add("loading", "active");
    loadingDiv.innerText = "Loading...";
    sideInfoTab.appendChild(loadingDiv);

    displaySelectedCard(id,name,img);

})

async function displaySelectedCard (id,name,img) {
    try{
    const cardDataRecieved = await getSelectedCard(id);

    // remove loading
    loadingDiv.remove();

    if(sideInfoTab) {
        sideInfoTab.replaceChildren(); // Removes all children... it removes any existing card in side tab
    }

    const leftPane = document.createElement("div");
    const cardImg = document.createElement("img");
    const cardName = document.createElement("h3");
    const cardId = document.createElement("h5");
    const cardDesc = document.createElement("h5");
    const cardAtk = document.createElement("h5");
    const cardDef = document.createElement("h5");
    const cardTypes = document.createElement("div");

    cardTypes.classList.add("cardTypes");
    cardDesc.style.overflowY = "scroll";
    cardDesc.style.maxHeight = "200px"
    cardAtk.innerText = cardDataRecieved.atk ? "ATK: "+cardDataRecieved.atk : "NA";
    cardDef.innerText = cardDataRecieved.def ? "DEF: "+cardDataRecieved.def : "NA";
    if(cardDataRecieved.types) {
        cardDataRecieved.types.forEach(type => {
        const cardType = document.createElement("span");
        cardType.classList.add("type");
        cardType.innerText = type;
        cardTypes.appendChild(cardType);
    })
    }
    cardDesc.innerText = cardDataRecieved.desc;
    cardImg.src = img;
    cardImg.style.maxHeight = "300px"
    cardName.innerText = name;
    cardId.innerText = "#"+id;
    leftPane.classList.add("leftPane");
    leftPane.appendChild(cardImg);
    leftPane.appendChild(cardId);
    leftPane.appendChild(cardName);
    leftPane.appendChild(cardTypes);
    leftPane.appendChild(cardAtk);
    leftPane.appendChild(cardDef);
    leftPane.appendChild(cardDesc);
    sideInfoTab.appendChild(leftPane);

    }catch(err) {
        console.log(err);
        loadingDiv.innerText = "Unable to load!"
    }
}

async function getSelectedCard(id) {
    // Cancel any previous request
    if (currentController) {
        currentController.abort();
    }

    currentController = new AbortController();

    const cardDataRecieved = {};
    try {
        const res = await axios.get("https://db.ygoprodeck.com/api/v7/cardinfo.php?id="+id,{signal: currentController.signal})
        
        cardDataRecieved.desc = res.data?.data[0]?.desc;
        cardDataRecieved.name = res.data?.data[0]?.name;
        cardDataRecieved.id = res.data?.data[0]?.id;
        cardDataRecieved.atk = res.data?.data[0]?.atk;
        cardDataRecieved.def = res.data?.data[0]?.def;
        cardDataRecieved.types = res.data?.data[0]?.typeline; // Array of types
        cardDataRecieved.img = res.data?.data[0]?.card_images[0]?.image_url;
    }catch(err){
        console.log(err);
    }
    return cardDataRecieved;
}