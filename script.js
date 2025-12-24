class WordlyDictionary {
    constructor() {
        this.apiUrl = 'https://api.dictionaryapi.dev/api/v2/entries/en/';
        this.initializeElements();
        this.attachEventListeners();
    }

    initializeElements() {
        this.searchForm = document.getElementById('search-form');
        this.wordInput = document.getElementById('word-input');
        this.loadingDiv = document.getElementById('loading');
        this.errorDiv = document.getElementById('error-message');
        this.resultsDiv = document.getElementById('word-results');
        this.wordTitle = document.getElementById('word-title');
        this.phoneticText = document.getElementById('phonetic-text');
        this.audioBtn = document.getElementById('audio-btn');
        this.definitionsContainer = document.getElementById('definitions-container');
    }

    attachEventListeners() {
        this.searchForm.addEventListener('submit', (e) => this.handleSearch(e));
        this.audioBtn.addEventListener('click', () => this.playAudio());
    }

    async handleSearch(event) {
        event.preventDefault();
        const word = this.wordInput.value.trim().toLowerCase();
        
        if (!word) {
            this.showError('Please enter a word to search.');
            return;
        }

        this.showLoading();
        
        try {
            const data = await this.fetchWordData(word);
            this.displayResults(data[0]);
        } catch (error) {
            this.showError('Word not found. Please try another word.');
        }
    }

    async fetchWordData(word) {
        const response = await fetch(`${this.apiUrl}${encodeURIComponent(word)}`);
        
        if (!response.ok) {
            throw new Error('Word not found');
        }
        
        return await response.json();
    }

    displayResults(wordData) {
        this.hideAllSections();
        
        this.wordTitle.textContent = wordData.word;
        this.displayPhonetics(wordData.phonetics);
        this.displayDefinitions(wordData.meanings);
        
        this.resultsDiv.classList.remove('hidden');
    }

    displayPhonetics(phonetics) {
        const phoneticWithAudio = phonetics.find(p => p.audio) || phonetics[0];
        
        if (phoneticWithAudio?.text) {
            this.phoneticText.textContent = phoneticWithAudio.text;
        } else {
            this.phoneticText.textContent = '';
        }

        if (phoneticWithAudio?.audio) {
            this.audioUrl = phoneticWithAudio.audio;
            this.audioBtn.classList.remove('hidden');
        } else {
            this.audioBtn.classList.add('hidden');
        }
    }

    displayDefinitions(meanings) {
        this.definitionsContainer.innerHTML = '';
        
        meanings.forEach(meaning => {
            const groupDiv = document.createElement('div');
            groupDiv.className = 'definition-group';
            
            const partOfSpeech = document.createElement('div');
            partOfSpeech.className = 'part-of-speech';
            partOfSpeech.textContent = meaning.partOfSpeech;
            groupDiv.appendChild(partOfSpeech);
            
            meaning.definitions.slice(0, 3).forEach(def => {
                const defItem = document.createElement('div');
                defItem.className = 'definition-item';
                
                const defText = document.createElement('div');
                defText.className = 'definition-text';
                defText.textContent = def.definition;
                defItem.appendChild(defText);
                
                if (def.example) {
                    const example = document.createElement('div');
                    example.className = 'example-text';
                    example.textContent = `"${def.example}"`;
                    defItem.appendChild(example);
                }
                
                groupDiv.appendChild(defItem);
            });
            
            if (meaning.synonyms?.length > 0) {
                const synonymsDiv = document.createElement('div');
                synonymsDiv.className = 'synonyms';
                
                const label = document.createElement('div');
                label.className = 'synonyms-label';
                label.textContent = 'Synonyms:';
                synonymsDiv.appendChild(label);
                
                const synonymsList = document.createElement('div');
                synonymsList.className = 'synonyms-list';
                
                meaning.synonyms.slice(0, 5).forEach(synonym => {
                    const tag = document.createElement('span');
                    tag.className = 'synonym-tag';
                    tag.textContent = synonym;
                    synonymsList.appendChild(tag);
                });
                
                synonymsDiv.appendChild(synonymsList);
                groupDiv.appendChild(synonymsDiv);
            }
            
            this.definitionsContainer.appendChild(groupDiv);
        });
    }

    playAudio() {
        if (this.audioUrl) {
            const audio = new Audio(this.audioUrl);
            audio.play().catch(() => {
                this.showError('Unable to play audio pronunciation.');
            });
        }
    }

    showLoading() {
        this.hideAllSections();
        this.loadingDiv.classList.remove('hidden');
    }

    showError(message) {
        this.hideAllSections();
        this.errorDiv.textContent = message;
        this.errorDiv.classList.remove('hidden');
    }

    hideAllSections() {
        this.loadingDiv.classList.add('hidden');
        this.errorDiv.classList.add('hidden');
        this.resultsDiv.classList.add('hidden');
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new WordlyDictionary();
});