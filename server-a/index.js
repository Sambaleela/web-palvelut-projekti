const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = 3001;

// Korjattu CORS asetukset
app.use(cors({
    origin: ['http://127.0.0.1:5500', 'http://localhost:5500', 'http://localhost:3000'],
    credentials: true
}));
app.use(express.json());

// Laajennettu eläintietokanta - 12 eläintä!
let animals = [
  {
    id: 1,
    name: "Murre",
    type: "kissa",
    age: 2,
    breed: "Eurooppalainen",
    description: "Iloinen ja leikkisä kissa, rakastaa pallon leikkimistä ja nappuloiden jahtaamista. Tulee hyvin toimeen lasten kanssa.",
    image: "🐱",
    status: "available",
    gender: "uros",
    size: "pieni",
    vaccinated: true,
    neutered: true,
    specialNeeds: false,
    specialNeedsDescription: "",
    arrivalDate: "2024-01-10",
    goodWith: ["lapset", "muut kissat"],
    notGoodWith: ["koirat"]
  },
  {
    id: 2,
    name: "Rekku",
    type: "koira",
    age: 3,
    breed: "Sekarotuinen",
    description: "Uskollinen ja lempeä koira, erinomainen perhekoira. Rakastaa pitkiä lenkkeilyjä ja rapsutusta.",
    image: "🐕",
    status: "available",
    gender: "uros", 
    size: "keskikokoinen",
    vaccinated: true,
    neutered: true,
    specialNeeds: false,
    specialNeedsDescription: "",
    arrivalDate: "2023-11-15",
    goodWith: ["lapset", "muut koirat"],
    notGoodWith: ["kissat"]
  },
  {
    id: 3,
    name: "Miina",
    type: "kissa",
    age: 1,
    breed: "Maidonvalvoja",
    description: "Vilkas ja utelias pentu, tulee hyvin toimeen muiden kissojen kanssa. Rakastaa korkeita paikkoja ja tikkaita.",
    image: "🐈",
    status: "available",
    gender: "naaras",
    size: "pieni",
    vaccinated: true,
    neutered: false,
    specialNeeds: false,
    specialNeedsDescription: "",
    arrivalDate: "2024-02-01",
    goodWith: ["muut kissat", "rauhallinen ympäristö"],
    notGoodWith: ["kovameluiset äänet"]
  },
  {
    id: 4,
    name: "Musti",
    type: "koira",
    age: 5,
    breed: "Labradorinnoutaja",
    description: "Rauhallinen ja koulutettu koira, ihanteellinen seurakoira. Tulee erinomaisesti toimeen muiden koirien kanssa.",
    image: "🐶",
    status: "available",
    gender: "uros",
    size: "suuri",
    vaccinated: true,
    neutered: true,
    specialNeeds: true,
    specialNeedsDescription: "Tarvitsee nivelille sopivaa liikuntaa. Ei saa hypätä korkealta.",
    arrivalDate: "2023-09-20",
    goodWith: ["muut koirat", "aikuiset"],
    notGoodWith: ["pienet lapset"]
  },
  {
    id: 5,
    name: "Pörrö",
    type: "kissa",
    age: 4,
    breed: "Persialainen",
    description: "Rauhallinen ja siro kissa, joka rakastaa rauhallista ympäristöä ja leppoisaa elämää. Ihanteellinen seurakissa aikuisille.",
    image: "🐾",
    status: "available",
    gender: "naaras",
    size: "pieni",
    vaccinated: true,
    neutered: true,
    specialNeeds: false,
    specialNeedsDescription: "",
    arrivalDate: "2023-12-05",
    goodWith: ["aikuiset", "rauhallinen ympäristö"],
    notGoodWith: ["lapset", "kovameluiset äänet"]
  },
  {
    id: 6,
    name: "Luna",
    type: "koira",
    age: 2,
    breed: "Saksanpaimenkoira",
    description: "Älykäs ja aktiivinen koira, tarvitsee paljon liikuntaa ja miellyttää erittäin helposti. Lojaali perheenjäsen.",
    image: "🦮",
    status: "available",
    gender: "naaras",
    size: "keskikokoinen",
    vaccinated: true,
    neutered: false,
    specialNeeds: false,
    specialNeedsDescription: "",
    arrivalDate: "2024-01-20",
    goodWith: ["kokeneet omistajat", "aktiivinen elämäntapa"],
    notGoodWith: ["aloittelijat", "pienet lapset"]
  },
  {
    id: 7,
    name: "Mimmi",
    type: "kissa",
    age: 6,
    breed: "Siamilainen",
    description: "Puhelias ja sosiaalinen kissa, joka rakastaa ihmisten seuraa. Erittäin älykäs ja utelias.",
    image: "😺",
    status: "available",
    gender: "naaras",
    size: "pieni",
    vaccinated: true,
    neutered: true,
    specialNeeds: false,
    specialNeedsDescription: "",
    arrivalDate: "2023-10-15",
    goodWith: ["ihmisten seura", "aktiivinen koti"],
    notGoodWith: ["pitkät yksinäisyydet"]
  },
  {
    id: 8,
    name: "Bruno",
    type: "koira", 
    age: 4,
    breed: "Bulldoggi",
    description: "Rauhallinen ja lempeä koira, joka sopii erityisen hyvin kerrostaloasumiseen. Rakastaa nukkumista ja herkuttelua.",
    image: "🐾",
    status: "available",
    gender: "uros",
    size: "keskikokoinen",
    vaccinated: true,
    neutered: true,
    specialNeeds: true,
    specialNeedsDescription: "Tarvitsee erityistä hengitystietä huomioivaa hoitoa. Ei kestä kuumaa säätä.",
    arrivalDate: "2023-08-30",
    goodWith: ["kerrostaloasuminen", "rauhallinen elämäntapa"],
    notGoodWith: ["korkeat lämpötilat", "liian pitkät lenkit"]
  },
  {
    id: 9,
    name: "Nalle",
    type: "kissa",
    age: 3,
    breed: "Maine Coon",
    description: "Suurikokoinen ja lempeä kissa, joka tulee erinomaisesti toimeen lasten ja muiden lemmikkien kanssa.",
    image: "🐈‍⬛",
    status: "available",
    gender: "uros",
    size: "suuri",
    vaccinated: true,
    neutered: true,
    specialNeeds: false,
    specialNeedsDescription: "",
    arrivalDate: "2024-01-05",
    goodWith: ["lapset", "muut lemmikit"],
    notGoodWith: []
  },
  {
    id: 10,
    name: "Hilkka",
    type: "koira",
    age: 7,
    breed: "Kultainennoutaja",
    description: "Kultainen ja lempeä seniorikoira, joka on koulutettu perustasolle. Rakastaa rauhallista elämää ja lyhyitä lenkkejä.",
    image: "🐕‍🦺",
    status: "available",
    gender: "naaras",
    size: "suuri",
    vaccinated: true,
    neutered: true,
    specialNeeds: true,
    specialNeedsDescription: "Seniorikoira, tarvitsee erityistä nivel- ja ravitsemushuoltoa.",
    arrivalDate: "2023-07-10",
    goodWith: ["rauhallinen ympäristö", "aikuiset"],
    notGoodWith: ["pitkät lenkit", "kova äänitaso"]
  },
  {
    id: 11,
    name: "Täplä",
    type: "kissa",
    age: 2,
    breed: "Bengali",
    description: "Villieläimen näköinen kaunotar, joka on yllättävän lempeä ja leikkisä. Rakastaa vesileikkejä ja uusien asioiden tutkimista.",
    image: "🐆",
    status: "available",
    gender: "naaras",
    size: "keskikokoinen",
    vaccinated: true,
    neutered: true,
    specialNeeds: false,
    specialNeedsDescription: "",
    arrivalDate: "2024-02-10",
    goodWith: ["kokeneet kissanomistajat", "aktiivinen leikki"],
    notGoodWith: ["aloittelijat"]
  },
  {
    id: 12,
    name: "Mökö",
    type: "kissa",
    age: 5,
    breed: "Brittiläinen lyhytkarva",
    description: "Tyyni ja maanläheinen kissa, joka rakastaa nukkumista pehmeillä paikoilla. Ihanteellinen seurakissa rauhalliseen kotiin.",
    image: "😸",
    status: "available",
    gender: "uros",
    size: "keskikokoinen",
    vaccinated: true,
    neutered: true,
    specialNeeds: false,
    specialNeedsDescription: "",
    arrivalDate: "2023-11-30",
    goodWith: ["rauhallinen koti", "aikuiset"],
    notGoodWith: ["kovameluiset äänet", "liian aktiiviset lapset"]
  }
];

// GET /animals - Kaikki eläimet
app.get('/animals', (req, res) => {
  console.log('GET /animals - Palautetaan', animals.length, 'eläintä');
  res.json(animals);
});

// GET /animals/:id - Yksi eläin
app.get('/animals/:id', (req, res) => {
  const animal = animals.find(a => a.id === parseInt(req.params.id));
  if (!animal) {
    return res.status(404).json({ error: 'Eläintä ei löytynyt' });
  }
  res.json(animal);
});

// POST /animals/:id/adopt - Adoptiohakemus
app.post('/animals/:id/adopt', async (req, res) => {
  try {
    const animalId = parseInt(req.params.id);
    const animal = animals.find(a => a.id === animalId);
    
    if (!animal) {
      return res.status(404).json({ error: 'Eläintä ei löytynyt' });
    }
    
    if (animal.status !== 'available') {
      return res.status(400).json({ error: 'Eläin ei ole adoptoitavissa' });
    }

    // Lähetä adoptiohakemus Server B:lle
    const adoptionData = {
      animalId: animalId,
      animalName: animal.name,
      adopterInfo: req.body
    };

    const serverBUrl = 'http://localhost:3002/adoptions';
    
    console.log('Lähetetään adoptio Server B:lle:', adoptionData);
    
    const response = await axios.post(serverBUrl, adoptionData);
    
    // Päivitä eläimen status
    animal.status = 'adopted';
    
    console.log('Adoptio onnistui:', response.data);
    
    res.json({ 
      success: true, 
      message: 'Adoptiohakemus lähetetty onnistuneesti',
      adoptionId: response.data.adoptionId
    });
    
  } catch (error) {
    console.error('Virhe adoptiossa:', error.message);
    console.error('Error details:', error.response?.data);
    res.status(500).json({ error: 'Adoptio epäonnistui: ' + error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server A käynnissä portissa ${PORT}`);
});