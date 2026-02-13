// ==UserScript==
// @name         Retro Bowl Cracker
// @namespace    http://tampermonkey.net/
// @version      1.1
// @description  Cracked client for retro bowl credits, salary cap, 1st draft picks, and more!
// @author       flancast90
// @match        https://freegamesunblocked76.github.io/retro-bowl/*
// @match        https://game316009.konggames.com/gamez/0031/6009/live/index.html
// @icon         https://www.google.com/s2/favicons?sz=64&domain=retrobowl.app
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function() {
    'use strict';

    const init = () => {
        console.log('Retro Bowl Cracker loaded');

        let isCollapsed = false;

        // Function to find the correct save data key
        const findSaveDataKey = () => {
            const possibleKeys = [
                'RetroBowl.0.savedata.ini',
                'RetroBowl.savedata.ini',
                'savedata.ini',
                'RetroBowl',
            ];

            for (let key of possibleKeys) {
                if (localStorage.getItem(key)) {
                    console.log('Found save data at key:', key);
                    return key;
                }
            }

            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key.toLowerCase().includes('retro') || 
                    key.toLowerCase().includes('bowl') || 
                    key.toLowerCase().includes('save')) {
                    console.log('Found potential save data at key:', key);
                    return key;
                }
            }

            return null;
        }

        let saveDataKey = null;

        const addCredits = (count) => {
            if (!saveDataKey) saveDataKey = findSaveDataKey();
            const saveData = localStorage.getItem(saveDataKey);
            if (!saveData) {
                alert('Save data not found! Make sure you have a saved game. Try playing the game first and saving.');
                console.log('Available localStorage keys:', Object.keys(localStorage));
                return;
            }
            const newSave = saveData.replace(/coach_credit="[0-9]+"/g, `coach_credit="${count}"`);
            localStorage.setItem(saveDataKey, newSave);
        }

        const changeSalaryCap = (salary) => {
            if (!saveDataKey) saveDataKey = findSaveDataKey();
            const saveData = localStorage.getItem(saveDataKey);
            if (!saveData) {
                alert('Save data not found!');
                return;
            }
            const newSave = saveData.replace(/salary_cap="[0-9]+"/g, `salary_cap="${salary}"`);
            localStorage.setItem(saveDataKey, newSave);
        }

        const changeDraft = (picks) => {
            if (!saveDataKey) saveDataKey = findSaveDataKey();
            const saveData = localStorage.getItem(saveDataKey);
            if (!saveData) {
                alert('Save data not found!');
                return;
            }
            const newSave = saveData.replace(/draft_picks_0="[0-9]+"/g, `draft_picks_0="${picks}"`);
            localStorage.setItem(saveDataKey, newSave);
        }

        const changeStadiumLvl = (lvl) => {
            if (!saveDataKey) saveDataKey = findSaveDataKey();
            const saveData = localStorage.getItem(saveDataKey);
            if (!saveData) {
                alert('Save data not found!');
                return;
            }
            let newSave = saveData.replace(/facility_upgraded_stadium="[0-9]+"/g, `facility_upgraded_stadium="${lvl}"`);
            newSave = newSave.replace(/facility_stadium="[0-9]+"/g, `facility_stadium="${lvl}"`);
            localStorage.setItem(saveDataKey, newSave);
        }

        const changeTrainingLvl = (lvl) => {
            if (!saveDataKey) saveDataKey = findSaveDataKey();
            const saveData = localStorage.getItem(saveDataKey);
            if (!saveData) {
                alert('Save data not found!');
                return;
            }
            let newSave = saveData.replace(/facility_upgraded_training="[0-9]+"/g, `facility_upgraded_training="${lvl}"`);
            newSave = newSave.replace(/facility_training="[0-9]+"/g, `facility_training="${lvl}"`);
            localStorage.setItem(saveDataKey, newSave);
        }

        const changeRehabLvl = (lvl) => {
            if (!saveDataKey) saveDataKey = findSaveDataKey();
            const saveData = localStorage.getItem(saveDataKey);
            if (!saveData) {
                alert('Save data not found!');
                return;
            }
            let newSave = saveData.replace(/facility_upgraded_rehab="[0-9]+"/g, `facility_upgraded_rehab="${lvl}"`);
            newSave = newSave.replace(/facility_rehab="[0-9]+"/g, `facility_rehab="${lvl}"`);
            localStorage.setItem(saveDataKey, newSave);
        }

        const changeXP = (xp) => {
            if (!saveDataKey) saveDataKey = findSaveDataKey();
            const saveData = localStorage.getItem(saveDataKey);
            if (!saveData) {
                alert('Save data not found!');
                return;
            }
            const newSave = saveData.replace(/coach_xp="[0-9]+"/g, `coach_xp="${xp}"`);
            localStorage.setItem(saveDataKey, newSave);
        }

        const improveTeamCondition = () => {
            if (!saveDataKey) saveDataKey = findSaveDataKey();
            const saveData = localStorage.getItem(saveDataKey);
            if (!saveData) {
                alert('Save data not found!');
                return;
            }
            let newSave = saveData.replace(/condition="[0-9]+"/g, `condition="10"`);
            newSave = newSave.replace(/morale="[0-9]+"/g, `morale="10"`);
            localStorage.setItem(saveDataKey, newSave);
        }

        const renameAllPlayers = (firstName, lastName) => {
            if (!saveDataKey) saveDataKey = findSaveDataKey();
            const saveData = localStorage.getItem(saveDataKey);
            if (!saveData) {
                alert('Save data not found!');
                return;
            }
            
            // Replace first names
            let newSave = saveData.replace(/first_name="[^"]*"/g, `first_name="${firstName}"`);
            // Replace last names
            newSave = newSave.replace(/last_name="[^"]*"/g, `last_name="${lastName}"`);
            // Also replace surname if that's used instead
            newSave = newSave.replace(/surname="[^"]*"/g, `surname="${lastName}"`);
            
            localStorage.setItem(saveDataKey, newSave);
            
            console.log(`All players renamed to ${firstName} ${lastName}`);
        }

        const maxOutPlayers = () => {
            if (!saveDataKey) saveDataKey = findSaveDataKey();
            let saveData = localStorage.getItem(saveDataKey);
            if (!saveData) {
                alert('Save data not found!');
                return;
            }
            
            // This function finds player data and sets their current rating to match their potential
            // The regex looks for patterns like: rating="3" potential="5" and changes to rating="5" potential="5"
            
            // Split the save data to process each player individually
            const playerRegex = /<player([^>]*)>/g;
            let match;
            let newSave = saveData;
            
            // Find all player tags and process them
            while ((match = playerRegex.exec(saveData)) !== null) {
                const playerData = match[1];
                
                // Extract potential value
                const potentialMatch = playerData.match(/potential="([0-9]+)"/);
                if (potentialMatch) {
                    const potential = potentialMatch[1];
                    
                    // Find the entire player tag
                    const fullPlayerTag = match[0];
                    
                    // Replace rating with potential value in this player tag
                    const updatedPlayerTag = fullPlayerTag.replace(/rating="[0-9]+"/g, `rating="${potential}"`);
                    
                    // Replace in the save data
                    newSave = newSave.replace(fullPlayerTag, updatedPlayerTag);
                }
            }
            
            // Alternative approach: replace rating with potential using a more general pattern
            // This looks for rating="X" followed eventually by potential="Y" and syncs them
            newSave = newSave.replace(/rating="([0-9]+)"([^<]*?)potential="([0-9]+)"/g, (match, rating, middle, potential) => {
                return `rating="${potential}"${middle}potential="${potential}"`;
            });
            
            localStorage.setItem(saveDataKey, newSave);
            
            console.log('All players maxed out to their potential');
        }

        const showAllKeys = () => {
            let keys = [];
            for (let i = 0; i < localStorage.length; i++) {
                keys.push(localStorage.key(i));
            }
            alert('All localStorage keys:\n' + keys.join('\n'));
            console.log('All localStorage keys:', keys);
        }

        const toggleBar = () => {
            const buttonsContainer = document.querySelector("#ctrlButtons");
            const ctrlBar = document.querySelector("#ctrlBar");
            if (!buttonsContainer || !ctrlBar) return;
            
            isCollapsed = !isCollapsed;
            buttonsContainer.style.display = isCollapsed ? 'none' : 'grid';
            
            const toggleBtn = document.querySelector("#toggleBtn");
            if (toggleBtn) {
                toggleBtn.innerHTML = isCollapsed ? '⚙️' : '✕';
                toggleBtn.style.width = isCollapsed ? '32px' : '100%';
            }
            
            ctrlBar.style.width = isCollapsed ? '32px' : '180px';
        }

        const injectCtrlBar = () => {
            const body = document.querySelector("body");
            if (!body) {
                console.error('Body element not found');
                return;
            }
            
            const existing = document.querySelector("#ctrlBar");
            if (existing) existing.remove();
            
            let div = document.createElement("div");
            div.id = "ctrlBar";
            div.style.cssText = `
                background: rgba(0, 0, 0, 0.85);
                backdrop-filter: blur(10px);
                position: fixed;
                z-index: 999999;
                top: 15px;
                right: 15px;
                padding: 10px;
                border-radius: 12px;
                box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                width: 180px;
                transition: all 0.3s ease;
            `;
            
            let toggleBtn = document.createElement("button");
            toggleBtn.id = "toggleBtn";
            toggleBtn.innerHTML = "✕";
            toggleBtn.style.cssText = `
                padding: 8px;
                border: none;
                border-radius: 8px;
                background: rgba(255, 255, 255, 0.1);
                color: #fff;
                cursor: pointer;
                font-size: 14px;
                margin-bottom: 8px;
                display: block;
                width: 100%;
                transition: all 0.2s ease;
                font-weight: 500;
            `;
            toggleBtn.addEventListener("click", toggleBar);
            toggleBtn.addEventListener("mouseenter", () => {
                toggleBtn.style.background = "rgba(255, 255, 255, 0.2)";
            });
            toggleBtn.addEventListener("mouseleave", () => {
                toggleBtn.style.background = "rgba(255, 255, 255, 0.1)";
            });
            div.appendChild(toggleBtn);
            
            let buttonsContainer = document.createElement("div");
            buttonsContainer.id = "ctrlButtons";
            buttonsContainer.style.cssText = `
                display: grid;
                gap: 6px;
                grid-template-columns: 1fr;
            `;
            div.appendChild(buttonsContainer);
            
            body.appendChild(div);
            console.log('Control bar injected');
        }

        const createButton = (id, text, onClick) => {
            const buttonsContainer = document.querySelector("#ctrlButtons");
            if (!buttonsContainer) {
                console.error('Buttons container not found');
                return;
            }
            let btn = document.createElement("button");
            btn.id = id;
            btn.innerText = text;
            btn.style.cssText = `
                padding: 8px 12px;
                border: none;
                border-radius: 8px;
                background: rgba(255, 255, 255, 0.1);
                color: #fff;
                cursor: pointer;
                font-size: 12px;
                font-weight: 500;
                transition: all 0.2s ease;
                text-align: left;
            `;
            btn.addEventListener("click", onClick);
            btn.addEventListener("mouseenter", () => {
                btn.style.background = "rgba(255, 255, 255, 0.2)";
                btn.style.transform = "translateX(-2px)";
            });
            btn.addEventListener("mouseleave", () => {
                btn.style.background = "rgba(255, 255, 255, 0.1)";
                btn.style.transform = "translateX(0)";
            });
            buttonsContainer.appendChild(btn);
        }

        const injectCreditsBtn = () => {
            createButton("creditsBtn", "💰 Credits", () => {
                const newCreditCount = window.prompt("How many credits would you like?");
                if (newCreditCount && !isNaN(newCreditCount)) {
                    addCredits(newCreditCount);
                    alert('Credits updated! Reloading...');
                    window.location.reload();
                }
            });
        }

        const injectSalaryBtn = () => {
            createButton("salaryBtn", "💵 Salary Cap", () => {
                const newSalary = window.prompt("What would you like your new salary cap to be?");
                if (newSalary && !isNaN(newSalary)) {
                    changeSalaryCap(newSalary);
                    alert('Salary cap updated! Reloading...');
                    window.location.reload();
                }
            });
        }

        const injectDraftBtn = () => {
            createButton("draftBtn", "📋 Draft Picks", () => {
                const newDraft = window.prompt("How many 1st round draft picks would you like?");
                if (newDraft && !isNaN(newDraft)) {
                    changeDraft(newDraft);
                    alert('Draft picks updated! Reloading...');
                    window.location.reload();
                }
            });
        }

        const injectStadiumBtn = () => {
            createButton("stadiumBtn", "🏟️ Stadium", () => {
                const newLvl = window.prompt("What level stadium do you want (0-10)?");
                if (newLvl && !isNaN(newLvl)) {
                    changeStadiumLvl(newLvl);
                    alert('Stadium level updated! Reloading...');
                    window.location.reload();
                }
            });
        }

        const injectTrainingBtn = () => {
            createButton("trainingBtn", "🏋️ Training", () => {
                const newLvl = window.prompt("What level training facilities do you want (0-10)?");
                if (newLvl && !isNaN(newLvl)) {
                    changeTrainingLvl(newLvl);
                    alert('Training level updated! Reloading...');
                    window.location.reload();
                }
            });
        }

        const injectRehabBtn = () => {
            createButton("rehabBtn", "🏥 Rehab", () => {
                const newLvl = window.prompt("What level rehab facilities do you want (0-10)?");
                if (newLvl && !isNaN(newLvl)) {
                    changeRehabLvl(newLvl);
                    alert('Rehab level updated! Reloading...');
                    window.location.reload();
                }
            });
        }

        const injectConditionBtn = () => {
            createButton("conditionBtn", "⚡ Condition", () => {
                if (confirm("Set all players to max condition and morale?")) {
                    improveTeamCondition();
                    alert('Team condition improved! Reloading...');
                    window.location.reload();
                }
            });
        }

        const injectRenameBtn = () => {
            createButton("renameBtn", "👤 Rename All", () => {
                const firstName = window.prompt("Enter first name for all players:");
                if (!firstName) return;
                
                const lastName = window.prompt("Enter last name for all players:");
                if (!lastName) return;
                
                if (confirm(`Rename ALL players to ${firstName} ${lastName}?`)) {
                    renameAllPlayers(firstName, lastName);
                    alert(`All players renamed to ${firstName} ${lastName}! Reloading...`);
                    window.location.reload();
                }
            });
        }

        const injectMaxOutBtn = () => {
            createButton("maxOutBtn", "⭐ Max Potential", () => {
                if (confirm("Max out all players to their potential rating?")) {
                    maxOutPlayers();
                    alert('All players maxed to potential! Reloading...');
                    window.location.reload();
                }
            });
        }

        const injectDebugBtn = () => {
            createButton("debugBtn", "🔍 Debug", () => {
                showAllKeys();
            });
        }

        const injectInfoBtn = () => {
            createButton("infoBtn", "ℹ️ Info", () => {
                alert(`RB Cracker v1.1
By flancast90
github.com/flancast90`);
            });
        }

        // Initialize all UI elements
        try {
            injectCtrlBar();
            injectCreditsBtn();
            injectSalaryBtn();
            injectDraftBtn();
            injectStadiumBtn();
            injectTrainingBtn();
            injectRehabBtn();
            injectConditionBtn();
            injectRenameBtn();
            injectMaxOutBtn();
            injectDebugBtn();
            injectInfoBtn();
            console.log('All buttons injected successfully');
            
            saveDataKey = findSaveDataKey();
            if (saveDataKey) {
                console.log('Save data found at:', saveDataKey);
            } else {
                console.log('No save data found yet. Play the game and save first.');
            }
        } catch(e) {
            console.error('Error initializing UI:', e);
        }
    }

    // Check if we're in an iframe or main page
    if (window.location.href.includes('freegamesunblocked76.github.io')) {
        console.log('On main page, waiting for iframe or direct game load...');
        setTimeout(() => {
            init();
        }, 2000);
    } else {
        window.addEventListener('load', init);
    }
})();
