// API URL:t
const SERVER_A_URL = 'http://localhost:3001';
const SERVER_B_URL = 'http://localhost:3002';

// DOM elementit
let animalsContainer;

// Sovelluksen alustus
document.addEventListener('DOMContentLoaded', function() {
    animalsContainer = document.getElementById('animals-container');
    loadAnimals();
});

// Hae eläimet Server A:lta
async function loadAnimals() {
    try {
        showLoading();
        
        const response = await fetch(`${SERVER_A_URL}/animals`);
        
        if (!response.ok) {
            throw new Error(`HTTP virhe! status: ${response.status}`);
        }
        
        const animals = await response.json();
        displayAnimals(animals);
        
    } catch (error) {
        console.error('Virhe eläinten haussa:', error);
        showError('Eläinten haku epäonnistui. Tarkista että palvelimet ovat käynnissä.');
    }
}

// Näytä latausindikaattori
function showLoading() {
    animalsContainer.innerHTML = '<div class="loading">Ladataan eläimiä...</div>';
}

// Näytä virheviesti
function showError(message) {
    animalsContainer.innerHTML = `
        <div class="message error">
            ${message}
            <br><br>
            <button onclick="loadAnimals()" class="adopt-btn">Yritä uudelleen</button>
        </div>
    `;
}

// Näytä eläimet ruudulla
function displayAnimals(animals) {
    if (!animals || animals.length === 0) {
        animalsContainer.innerHTML = '<div class="message">Ei adoptoitavia eläimiä saatavilla.</div>';
        return;
    }

    animalsContainer.innerHTML = animals.map(animal => `
        <div class="animal-card">
            <div class="animal-image">
                ${animal.image || '🐾'}
            </div>
            <h3 class="animal-name">${animal.name}</h3>
            <span class="animal-type">${animal.type}</span>
            <p class="animal-info"><strong>Ikä:</strong> ${animal.age} vuotta</p>
            <p class="animal-info"><strong>Rotu:</strong> ${animal.breed}</p>
            
            <p class="animal-description">
                ${animal.description.length > 100 ? animal.description.substring(0, 100) + '...' : animal.description}
            </p>
            
            <div class="button-container">
                <button 
                    onclick="showAnimalDetails(${animal.id})" 
                    class="btn-view-details"
                >
                    📖 Katso lisää
                </button>
                
                <button 
                    onclick="showAdoptionForm(${animal.id})" 
                    class="adopt-btn"
                    ${animal.status !== 'available' ? 'disabled' : ''}
                >
                    ${animal.status === 'available' ? '🐾 Adoptoi' : '✅ Adoptoitu'}
                </button>
            </div>
        </div>
    `).join('');
}

// Näytä eläimen yksityiskohdat
async function showAnimalDetails(animalId) {
    try {
        const response = await fetch(`${SERVER_A_URL}/animals/${animalId}`);
        const animal = await response.json();
        
        if (!animal) return;

        // Luo terveystietojen HTML
        const healthInfoHtml = `
            <div class="health-info-grid">
                <div class="health-card ${animal.vaccinated ? 'vaccinated' : 'not-vaccinated'}">
                    <strong>Rokotettu:</strong><br>
                    <span>${animal.vaccinated ? '✅ Kyllä' : '❌ Ei'}</span>
                </div>
                
                <div class="health-card ${animal.neutered ? 'neutered' : 'not-neutered'}">
                    <strong>Leikattu:</strong><br>
                    <span>${animal.neutered ? '✅ Kyllä' : '❌ Ei'}</span>
                </div>
            </div>
            
            ${animal.specialNeeds ? `
                <div class="special-needs-card">
                    <strong>⚠️ Erityistarpeet:</strong><br>
                    ${animal.specialNeedsDescription}
                </div>
            ` : ''}
            
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin: 20px 0;">
                <div class="compatibility-card">
                    <strong>Tulee hyvin toimeen:</strong><br>
                    ${animal.goodWith && animal.goodWith.length > 0 ? animal.goodWith.map(item => `• ${item}`).join('<br>') : 'Ei tietoa'}
                </div>
                
                ${animal.notGoodWith && animal.notGoodWith.length > 0 ? `
                    <div class="incompatibility-card">
                        <strong>Ei sovi:</strong><br>
                        ${animal.notGoodWith.map(item => `• ${item}`).join('<br>')}
                    </div>
                ` : '<div></div>'}
            </div>
            
            <div class="arrival-date-card">
                <strong>Saapunut eläinsuojalle:</strong> ${animal.arrivalDate || 'Ei tietoa'}
            </div>
        `;

        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal-content animal-details-modal">
                    <button class="modal-close" onclick="closeForm()">&times;</button>
                    
                    <div class="animal-details-header">
                        <div class="animal-image-large">
                            ${animal.image || '🐾'}
                        </div>
                        
                        <div class="animal-details-info">
                            <h2>${animal.name}</h2>
                            <span class="animal-type">${animal.type}</span>
                            
                            <div class="animal-stats">
                                <p><strong>Ikä:</strong> ${animal.age} vuotta</p>
                                <p><strong>Rotu:</strong> ${animal.breed}</p>
                                <p><strong>Sukupuoli:</strong> ${animal.gender || 'ei määritetty'}</p>
                                <p><strong>Koko:</strong> ${animal.size || 'keskikokoinen'}</p>
                                <p><strong>Status:</strong> 
                                    <span class="status-${animal.status}">
                                        ${animal.status === 'available' ? 'Adoptoitavissa' : 'Adoptoitu'}
                                    </span>
                                </p>
                            </div>
                        </div>
                    </div>
                    
                    <!-- TERVEYSTIEDOT -->
                    ${healthInfoHtml}
                    
                    <div class="description-box">
                        <h3>📝 Kuvaus</h3>
                        <p>${animal.description}</p>
                    </div>
                    
                    <div class="action-buttons">
                        <button 
                            type="button" 
                            onclick="closeForm()" 
                            class="btn-cancel" 
                        >
                            Sulje
                        </button>
                        
                        <button 
                            onclick="showAdoptionForm(${animal.id}); closeForm();" 
                            class="btn-submit"
                            ${animal.status !== 'available' ? 'disabled' : ''}
                        >
                            ${animal.status === 'available' ? '🐾 Adoptoi ' + animal.name : '✅ Adoptoitu'}
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        
    } catch (error) {
        console.error('Virhe eläimen tietojen haussa:', error);
        alert('Eläimen tietojen haku epäonnistui');
    }
}

// Näytä adoptiolomake
async function showAdoptionForm(animalId) {
    try {
        const response = await fetch(`${SERVER_A_URL}/animals/${animalId}`);
        const animal = await response.json();
        
        if (!animal) return;

        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal-content">
                    <button class="modal-close" onclick="closeForm()">&times;</button>
                    <h2>Adoptoi ${animal.name}</h2>
                    <div style="text-align: center; margin-bottom: 20px;">
                        <div style="font-size: 3em; margin-bottom: 10px;">${animal.image || '🐾'}</div>
                        <p><strong>${animal.breed}</strong> • ${animal.age} vuotta • ${animal.gender}</p>
                    </div>
                    
                    <form id="adoptionForm">
                        <div class="form-group">
                            <label for="name">Koko nimi *</label>
                            <input type="text" id="name" required placeholder="Matti Meikäläinen">
                        </div>
                        
                        <div class="form-group">
                            <label for="email">Sähköposti *</label>
                            <input type="email" id="email" required placeholder="matti@example.com">
                        </div>
                        
                        <div class="form-group">
                            <label for="phone">Puhelinnumero *</label>
                            <input type="tel" id="phone" required placeholder="040 123 4567">
                        </div>
                        
                        <div class="form-group">
                            <label for="address">Katuosoite *</label>
                            <textarea id="address" required rows="3" placeholder="Eläinkatu 12, 65100 Vaasa"></textarea>
                        </div>
                        
                        <div class="form-group">
                            <label for="experience">Aikaisempi kokemus lemmikeistä</label>
                            <textarea id="experience" rows="3" placeholder="Kerro lyhyesti kokemuksistasi lemmikkien kanssa..."></textarea>
                        </div>
                        
                        <div class="form-group">
                            <label for="message">Miksi haluat adoptoida juuri tämän eläimen?</label>
                            <textarea id="message" rows="3" placeholder="Kerro miksi ${animal.name} olisi sinulle täydellinen lemmikki..."></textarea>
                        </div>
                        
                        <div class="form-buttons">
                            <button type="button" onclick="closeForm()" class="btn-cancel">Peruuta</button>
                            <button type="submit" class="btn-submit">Lähetä hakemus</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        
        document.getElementById('adoptionForm').addEventListener('submit', function(e) {
            e.preventDefault();
            submitAdoption(animalId);
        });
        
    } catch (error) {
        console.error('Virhe lomakkeen avaamisessa:', error);
        alert('Lomakkeen avaaminen epäonnistui');
    }
}

// Sulje lomake
function closeForm() {
    const modal = document.querySelector('.modal-overlay');
    if (modal) modal.remove();
}

// Lähetä adoptiohakemus
async function submitAdoption(animalId) {
    try {
        const formData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            address: document.getElementById('address').value,
            experience: document.getElementById('experience').value,
            message: document.getElementById('message').value
        };

        // Validaatio
        if (!formData.name || !formData.email || !formData.phone || !formData.address) {
            alert('Täytä kaikki pakolliset kentät (tähdellä merkatut)');
            return;
        }

        const response = await fetch(`${SERVER_A_URL}/animals/${animalId}/adopt`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });

        const result = await response.json();

        if (result.success) {
            closeForm();
            
            // HAE ELÄIMEN TIEDOT
            const animalResponse = await fetch(`${SERVER_A_URL}/animals/${animalId}`);
            const animal = await animalResponse.json();
            
            // HAE ELÄIMEN NIMI
            const animalName = animal.name;
            
            // SIIRRY KIITOS-SIVULLE
            window.location.href = `kiitos.html?animal=${encodeURIComponent(animalName)}`;
            
        } else {
            throw new Error(result.error || 'Adoptio epäonnistui');
        }
        
    } catch (error) {
        console.error('Virhe adoptiossa:', error);
        alert('Adoptio epäonnistui: ' + error.message);
    }
}

// Sulje modal ESC-näppäimellä
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeForm();
    }
});

// Sulje modal overlayia klikkaamalla
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal-overlay')) {
        closeForm();
    }
});