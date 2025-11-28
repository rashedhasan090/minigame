document.addEventListener('DOMContentLoaded', () => {
    const outputArea = document.getElementById('game-output');
    const inputField = document.getElementById('command-input');
    const attemptsDisplay = document.getElementById('attempts-display');
    const defconDisplay = document.getElementById('defcon-display');

    let gameState = 'MENU'; // MENU, PLAYING, GAME_OVER
    let secretCode = '';
    let attempts = 0;
    let maxAttempts = 10;
    let difficulty = 'NORMAL';

    // Sound effects (simulated with AudioContext if needed, or placeholders)
    // For simplicity, we'll just use visual cues, but here's a placeholder for beep
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

    function playBeep(freq = 440, duration = 0.1, type = 'square') {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    }

    function printLine(text, className = '') {
        const p = document.createElement('p');
        p.textContent = text;
        if (className) p.classList.add(className);
        outputArea.appendChild(p);
        outputArea.scrollTop = outputArea.scrollHeight;
    }

    function startGame(selectedDifficulty) {
        gameState = 'PLAYING';
        difficulty = selectedDifficulty;
        attempts = 0;

        // Generate random 4-digit code
        secretCode = Math.floor(1000 + Math.random() * 9000).toString();

        if (difficulty === 'EASY') maxAttempts = 15;
        else if (difficulty === 'HARD') maxAttempts = 5;
        else maxAttempts = 10; // NORMAL

        printLine('----------------------------------------');
        printLine(`DIFFICULTY: ${difficulty}`);
        printLine(`TARGET: LAUNCH CODES (4 DIGITS)`);
        printLine(`ATTEMPTS AUTHORIZED: ${maxAttempts}`);
        printLine('ENTER 4-DIGIT LAUNCH CODE:');

        updateStatus();
    }

    function updateStatus() {
        attemptsDisplay.textContent = `ATTEMPTS: ${attempts}/${maxAttempts}`;

        // Update DEFCON based on attempts used
        const percentUsed = attempts / maxAttempts;
        let defcon = 5;
        if (percentUsed > 0.2) defcon = 4;
        if (percentUsed > 0.4) defcon = 3;
        if (percentUsed > 0.6) defcon = 2;
        if (percentUsed > 0.8) defcon = 1;

        defconDisplay.textContent = `DEFCON: ${defcon}`;
        if (defcon === 1) defconDisplay.classList.add('error');
        else defconDisplay.classList.remove('error');
    }

    function handleInput(command) {
        printLine(`> ${command}`);
        playBeep(800, 0.05);

        if (gameState === 'MENU') {
            if (command === 'HELP') {
                printLine('COMMANDS: PLAY, HELP, CLEAR');
            } else if (command === 'PLAY') {
                printLine('SELECT DIFFICULTY: EASY, NORMAL, HARD');
                gameState = 'SELECT_DIFFICULTY';
            } else if (command === 'CLEAR') {
                outputArea.innerHTML = '';
                printLine('W.O.P.R. SYSTEM READY.');
            } else if (command === 'GLOBAL THERMONUCLEAR WAR') {
                printLine('WOULDN\'T YOU PREFER A GOOD GAME OF CHESS?', 'success');
            } else {
                printLine('UNKNOWN COMMAND. TYPE "HELP" FOR LIST.');
            }
        } else if (gameState === 'SELECT_DIFFICULTY') {
            if (['EASY', 'NORMAL', 'HARD'].includes(command)) {
                startGame(command);
            } else {
                printLine('INVALID SELECTION. CHOOSE: EASY, NORMAL, HARD');
            }
        } else if (gameState === 'PLAYING') {
            // Validate input is 4 digits
            if (!/^\d{4}$/.test(command)) {
                printLine('INVALID CODE. ENTER 4 DIGITS.');
                return;
            }

            attempts++;
            updateStatus();

            if (command === secretCode) {
                endGame(true);
            } else {
                if (attempts >= maxAttempts) {
                    endGame(false);
                } else {
                    // Give hint
                    const guessNum = parseInt(command);
                    const secretNum = parseInt(secretCode);
                    if (guessNum < secretNum) printLine('INCORRECT. CODE IS HIGHER.');
                    else printLine('INCORRECT. CODE IS LOWER.');
                }
            }
        } else if (gameState === 'GAME_OVER') {
            if (command === 'YES' || command === 'Y') {
                gameState = 'MENU';
                printLine('SHALL WE PLAY A GAME?');
            } else {
                printLine('CONNECTION TERMINATED.');
            }
        }
    }

    function endGame(win) {
        gameState = 'GAME_OVER';
        if (win) {
            printLine('ACCESS GRANTED.', 'success');
            printLine('LAUNCH SEQUENCE INITIATED...', 'success');
            playBeep(1200, 0.5, 'sawtooth');
            // ASCII Art or animation could go here
            setTimeout(() => {
                printLine('*** GAME WON ***', 'success');
                printLine('PLAY AGAIN? (YES/NO)');
            }, 1000);
        } else {
            printLine('ACCESS DENIED. LOCKOUT INITIATED.', 'error');
            printLine(`CORRECT CODE WAS: ${secretCode}`, 'error');
            playBeep(200, 0.5, 'sawtooth');
            printLine('*** GAME OVER ***', 'error');
            printLine('PLAY AGAIN? (YES/NO)');
        }
    }

    inputField.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const command = inputField.value.trim().toUpperCase();
            if (command) {
                handleInput(command);
                inputField.value = '';
            }
        }
    });

    // Initial focus
    document.addEventListener('click', () => inputField.focus());
});
