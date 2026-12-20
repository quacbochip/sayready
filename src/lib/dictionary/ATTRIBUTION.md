# Dictionary data

`en-vi.json` holds the top 7,093 common English words.

It is derived from the **Skypedia English-Vietnamese Dictionary**
(https://github.com/skypediacode/english-vietnamese-dictionary), which is
licensed under CC BY-SA 4.0. That project compiles data from the MinhQND
Dictionary, Wiktionary, vntk/dictionary and Ho Ngoc Duc's Free Vietnamese
Dictionary Project.

The word list order comes from google-10000-english.

The file keeps one entry per word: IPA, part of speech, and up to two short
Vietnamese senses. The app credits this source in the report footer.

Remote fallbacks, used only for words that are not in the local file:

- https://dict.minhqnd.com/api/v1/lookup (Vietnamese meanings and IPA)
- https://api.dictionaryapi.dev/api/v2/entries/en/{word} (English definitions
  and human audio recordings)
- Browser speech synthesis when no recording is available
