---
repo: CSC3160-Fall-26
plate: attention
caption: Nine words in two languages, tied by threads: the more attention a word pays to another, the more of its threads go there. By meaning it looks for its translation, by grammar for its neighbours.
chapter: 4
drawn: tube | fruit
score: 2 1 3 / 4
live: right
summary: How machines hear, read and speak: the voice, sound as numbers, words as directions, and models that answer.
topics: Source-filter model > lec/1-5_Speech_fundamentals_and_digital_speech_processing.md#23-source-filter-model | Hearing thresholds and masking > lec/1-5_Speech_fundamentals_and_digital_speech_processing.md#34-hearing-thresholds-and-masking | Nyquist and aliasing > lec/1-5_Speech_fundamentals_and_digital_speech_processing.md#41-nyquist-and-aliasing | Cepstrum > lec/6-7_Speech_representation_and_phonetics.md#2-cepstrum | Dynamic time warping > lec/6-7_Speech_representation_and_phonetics.md#5-dynamic-time-warping | Subword tokenization and BPE > lec/8-11_Text_words_syntax_and_embedding.md#2-subword-tokenization-and-bpe | Word2vec: CBOW and skip-gram > lec/8-11_Text_words_syntax_and_embedding.md#15-word2vec-cbow-and-skip-gram | N-gram language models > lec/12-14_Language_models_and_machine_translation.md#1-n-gram-language-models | Neural machine translation > lec/12-14_Language_models_and_machine_translation.md#4-neural-machine-translation | Self-attention > lec/15-18_Transformer_SSL_ASR_and_TTS.md#11-self-attention | Automatic speech recognition > lec/15-18_Transformer_SSL_ASR_and_TTS.md#3-automatic-speech-recognition | Text-to-speech synthesis > lec/15-18_Transformer_SSL_ASR_and_TTS.md#4-text-to-speech-synthesis | Large language models > lec/19-23_Chatbots_QA_LLMs_and_affect.md#3-large-language-models | Affect: feelings in language > lec/19-23_Chatbots_QA_LLMs_and_affect.md#5-affect
also: nlp, llm, 语音, 语言, 自然语言处理
---
## From a sound in the air to an answer

Six long texts follow twenty-three lectures: first the voice, the ear and sound as numbers, then words, grammar and translation, and finally the models that recognize speech, speak and chat. Each opens with a condensed list of facts and then explains one idea after another, in English with a Chinese word here and there. Questions come right after the idea they need, and in multiple choice the wrong answers are explained too. Two collections of solved questions and a tutorial on sound go with them.

## A voice has two halves

The vocal folds buzz: the faster the buzz, the higher the pitch. Throat, tongue and lips form a tube that lets some tones pass better than others, and that makes the vowel. The two halves hardly know of each other. Whispering switches the buzz off, and the vowels are still there. Helium changes how the tube rings, so the voice turns comical although the pitch barely moves. A plain tube of 17 centimetres, about the length of the real one, rings at 500, 1500 and 2500 hertz, close to the little vowel at the start of “about”.

## Cherries point the same way as strawberries

What a word means can be counted. In one table, cherry turns up near pie 442 times, strawberry 60 times, digital 5 times. Read as directions, the two fruits point the same way and digital almost at a right angle to them, though nobody has told the machine what a fruit is.

## Words that look at each other

In a Transformer every word asks for something and offers something. Then it collects from the whole sentence, itself included, and takes most from where question and offer fit best. One such way of looking is called a head; real models have many, the drawing has two. By meaning, the words find their translations; only “the” finds nobody and keeps two threads out of three, since Latin has no word for it. By grammar the two sentences let go of each other, and every little word holds on to its noun.
