var CD_Voice = {
      _pendingUtterance: null
    , _voicesChangedHandler: null

    , speakWithVoice: function(utterance, voices) {
        var language = utterance.lang.toLowerCase();
        var languagePrefix = language.split('-')[0];
        var voice = null;

        for (var i = 0; i < voices.length; i++) {
            if (voices[i].lang.toLowerCase().replace('_', '-') == language) {
                voice = voices[i];
                break;
            }
        }
        if (!voice) {
            for (var j = 0; j < voices.length; j++) {
                var voiceLanguage = voices[j].lang.toLowerCase().replace('_', '-');
                if (voiceLanguage == languagePrefix || voiceLanguage.indexOf(languagePrefix + '-') == 0) {
                    voice = voices[j];
                    break;
                }
            }
        }
        if (!voice) {
            console.error('No ' + utterance.lang + ' speech voice is installed.');
            return;
        }

        utterance.voice = voice;
        window.speechSynthesis.speak(utterance);
    }

    , playVoice: function() {
        var event = CatchEvent(CD_PhraseInited, CD_PhraseChanged, CD_PhraseUpdated);

        if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') {
            console.error('Speech synthesis is not supported by this browser.');
            return;
        }

        window.speechSynthesis.cancel();

        var utterance = new window.SpeechSynthesisUtterance(event.phrase);
        utterance.lang = window.LANG == 'RU' ? 'ru-RU' : 'en-US';
        utterance.onerror = function(error) {
            console.error('Speech synthesis failed:', error.error);
        };

        var voices = window.speechSynthesis.getVoices();
        if (voices.length) {
            this.speakWithVoice(utterance, voices);
            return;
        }

        this._pendingUtterance = utterance;
        if (!this._voicesChangedHandler) {
            var _this = this;
            this._voicesChangedHandler = function() {
                var loadedVoices = window.speechSynthesis.getVoices();
                if (!loadedVoices.length) {
                    return;
                }

                window.speechSynthesis.removeEventListener('voiceschanged', _this._voicesChangedHandler);
                _this._voicesChangedHandler = null;

                var pendingUtterance = _this._pendingUtterance;
                _this._pendingUtterance = null;
                if (pendingUtterance) {
                    _this.speakWithVoice(pendingUtterance, loadedVoices);
                }
            };
            window.speechSynthesis.addEventListener('voiceschanged', this._voicesChangedHandler);
        }
    }
};
