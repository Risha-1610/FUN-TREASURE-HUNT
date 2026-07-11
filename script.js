/* --- GAME STATE & INVENTORY SYSTEM --- */
let player = {
    name: "Explorer",
    gender: "Explorer",
    coins: 0,
    xp: 0,
    currentClue: 0,
    equipped: { hair: 'Default', torso: 'Ragged Cloth', legs: 'Worn Trousers' },
    inventory: ['Default', 'Ragged Cloth', 'Worn Trousers']
};

// Riddles Database with varying difficulty payouts
const riddles = [
    { q: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?", a: "echo", coins: 20, xp: 50 },
    { q: "A box without hinges, key, or lid, yet golden treasure inside is hid. What am I?", a: "egg", coins: 30, xp: 70 },
    { q: "What has hands but cannot clap, and points the path but has no map?", a: "clock", coins: 40, xp: 100 },
    { q: "The more of them you take, the more you leave behind. What are they?", a: "footsteps", coins: 60, xp: 150 }
];

// Shop Items Configuration
const shopItems = [
    { id: 'golden-helm', category: 'hair', name: 'Golden Conqueror Helm', cost: 20, color: '#ffb703' },
    { id: 'pirate-tricorn', category: 'hair', name: 'Captain Tricorn', cost: 40, color: '#3d261c' },
    { id: 'jungle-cammo', category: 'torso', name: 'Guerilla Tunic', cost: 30, color: '#4f772d' },
    { id: 'royal-armor', category: 'torso', name: 'Conquistador Plate', cost: 70, color: '#e5e5e5' },
    { id: 'crimson-pants', category: 'legs', name: 'Crimson Silk Pantaloons', cost: 25, color: '#9b2226' },
    { id: 'gilded-boots', category: 'legs', name: 'Gilded Greaves', cost: 50, color: '#ee9b00' }
];

/* --- PAGE ROUTER --- */
function goToPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(`page-${pageId}`).classList.add('active');
    
    // Only display HUD shop triggers when the game properly begins
    if(pageId === 'game') {
        document.getElementById('hud-shop-btn').style.display = 'block';
    } else if(pageId === 'home' || pageId === 'setup') {
        document.getElementById('hud-shop-btn').style.display = 'none';
    }
}

/* --- GAME ACTION MOTORS --- */
function startGame() {
    const nameInput = document.getElementById('player-name').value.trim();
    if(!nameInput) { alert("Please input a valid explorer moniker!"); return; }
    
    player.name = nameInput;
    player.gender = document.getElementById('player-gender').value;
    player.coins = 0;
    player.xp = 0;
    player.currentClue = 0;
    
    updateHUD();
    loadRiddle();
    goToPage('game');
}

function loadRiddle() {
    if(player.currentClue >= riddles.length) {
        // Player reached the center of the Lost City
        document.getElementById('cert-name').innerText = player.name;
        document.getElementById('cert-coins').innerText = player.coins;
        document.getElementById('cert-xp').innerText = player.xp;
        document.getElementById('hud-shop-btn').style.display = 'none';
        goToPage('win');
        return;
    }

    const current = riddles[player.currentClue];
    document.getElementById('jungle-depth-title').innerText = `Jungle Depths - Layer ${player.currentClue + 1} of ${riddles.length}`;
    document.getElementById('riddle-box').innerText = current.q;
    document.getElementById('riddle-answer').value = "";
    document.getElementById('game-feedback').innerText = "";
    
    // Update visual map percentage tracker
    const progressPercent = (player.currentClue / riddles.length) * 100;
    document.getElementById('map-progress').style.width = `${progressPercent}%`;
}

function checkAnswer() {
    const playerAns = document.getElementById('riddle-answer').value.trim().toLowerCase();
    const current = riddles[player.currentClue];

    if(playerAns === current.a) {
        player.coins += current.coins;
        player.xp += current.xp;
        player.currentClue++;
        updateHUD();
        document.getElementById('game-feedback').style.color = "green";
        document.getElementById('game-feedback').innerText = `Correct! +${current.coins} Coins awarded. Trudging forward...`;
        
        setTimeout(loadRiddle, 1500);
    } else {
        document.getElementById('game-feedback').style.color = "red";
        document.getElementById('game-feedback').innerText = "The Jungle shakes... That answer is incorrect. Try reading between the lines!";
    }
}

/* --- HUD & VISUAL SYNCHRONIZERS --- */
function updateHUD() {
    document.getElementById('hud-coins').innerText = player.coins;
    document.getElementById('hud-xp').innerText = player.xp;
    renderShop();
}

function updateAvatarVisuals() {
    const hairLayer = document.getElementById('layer-hair');
    const torsoLayer = document.getElementById('layer-torso');
    const legsLayer = document.getElementById('layer-legs');

    hairLayer.style.backgroundColor = getEquipmentColor('hair', player.equipped.hair);
    torsoLayer.style.backgroundColor = getEquipmentColor('torso', player.equipped.torso);
    legsLayer.style.backgroundColor = getEquipmentColor('legs', player.equipped.legs);
}

function getEquipmentColor(category, itemName) {
    if(itemName === 'Default' || itemName === 'Ragged Cloth' || itemName === 'Worn Trousers') {
        if(category === 'hair') return '#4a3728';
        if(category === 'torso') return '#a0816c';
        return '#4e525a';
    }
    const match = shopItems.find(i => i.name === itemName);
    return match ? match.color : 'transparent';
}

/* --- CAMP SHOP BUSINESS LOGIC --- */
function toggleShop() {
    const overlay = document.getElementById('shop-overlay');
    if(overlay.style.display === 'flex') {
        overlay.style.display = 'none';
    } else {
        renderShop();
        overlay.style.display = 'flex';
    }
}

function renderShop() {
    const container = document.getElementById('shop-items-container');
    container.innerHTML = "";

    shopItems.forEach(item => {
        const isOwned = player.inventory.includes(item.name);
        const isEquipped = player.equipped[item.category] === item.name;
        
        let actionBtn = '';
        if(isEquipped) {
            actionBtn = `<span style="color:var(--gold); font-weight:bold;">Equipped</span>`;
        } else if(isOwned) {
            actionBtn = `<button class="btn" style="padding:4px 10px; font-size:12px;" onclick="equipItem('${item.category}', '${item.name}')">Equip</button>`;
        } else {
            actionBtn = `<button class="btn btn-shop" style="padding:4px 10px; font-size:12px;" onclick="buyItem('${item.id}')">Buy (${item.cost}c)</button>`;
        }

        container.innerHTML += `
            <div class="shop-item ${isOwned ? 'owned' : ''}">
                <div style="width:25px; height:25px; background:${item.color}; border-radius:4px; border:1px solid #fff;"></div>
                <strong style="font-size:12px; text-align:center;">${item.name}</strong>
                <span style="font-size:11px; color:#ccc;">${item.category.toUpperCase()}</span>
                ${actionBtn}
            </div>
        `;
    });
}

function buyItem(itemId) {
    const item = shopItems.find(i => i.id === itemId);
    if(!item) return;

    if(player.coins >= item.cost) {
        player.coins -= item.cost;
        player.inventory.push(item.name);
        player.equipped[item.category] = item.name;
        updateHUD();
        updateAvatarVisuals();
        alert(`You acquired and equipped the ${item.name}!`);
    } else {
        alert("Not enough expedition gold! Solve more jungle riddles down the path.");
    }
}

function equipItem(category, itemName) {
    player.equipped[category] = itemName;
    updateHUD();
    updateAvatarVisuals();
}

function restartGame() {
    player.inventory = ['Default', 'Ragged Cloth', 'Worn Trousers'];
    player.equipped = { hair: 'Default', torso: 'Ragged Cloth', legs: 'Worn Trousers' };
    document.getElementById('player-name').value = "";
    updateAvatarVisuals();
    goToPage('home');
}
