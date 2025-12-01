const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3002;

app.use(cors());
app.use(express.json());

let adoptions = [];
let adoptionCounter = 1;

// POST /adoptions - Vastaanota adoptiohakemus
app.post('/adoptions', (req, res) => {
  try {
    const { animalId, animalName, adopterInfo } = req.body;
    
    // Tarkista että samaa eläintä ei adoptoida uudestaan
    const existingAdoption = adoptions.find(a => a.animalId === animalId);
    if (existingAdoption) {
      return res.status(400).json({ error: 'Eläin on jo adoptoitu' });
    }
    
    // Luo uusi adoptio
    const newAdoption = {
      adoptionId: adoptionCounter++,
      animalId,
      animalName,
      adopterInfo,
      adoptionDate: new Date().toISOString(),
      status: 'completed'
    };
    
    adoptions.push(newAdoption);
    
    console.log('Uusi adoptio:', newAdoption);
    
    res.json({
      success: true,
      adoptionId: newAdoption.adoptionId,
      message: 'Adoptio tallennettu onnistuneesti'
    });
    
  } catch (error) {
    console.error('Virhe adoptiossa:', error);
    res.status(500).json({ error: 'Adoptiovirhe' });
  }
});

// GET /adoptions - Kaikki adoptoinnit (testausta varten)
app.get('/adoptions', (req, res) => {
  res.json(adoptions);
});

app.listen(PORT, () => {
  console.log(`Server B käynnissä portissa ${PORT}`);
});