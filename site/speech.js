// Generated speech lab data: prompts, profiles and loudness envelopes (20 per second) for lip movement.
const SPEECH={
"q": {
"talk": "What brought you in today?",
"rep1": "Repeat after me. No ifs, ands, or buts.",
"rep2": "Repeat after me. Today is a sunny day in Gotham.",
"name": "What is this called?",
"easy": "Close your eyes.",
"hard": "Point to the ceiling, then to the floor.",
"amr": "Say puh tuh kuh, puh tuh kuh, as fast as you can."
},
"p": {
"normal": {
"g": "Reference",
"n": "Normal speech",
"les": "No lesion",
"why": "For comparison. Same voice, same phrases.",
"row": [
"Normal",
"Kept",
"Kept",
"Kept",
"Kept",
"Kept"
],
"l": {
"talk": {
"t": "It came on suddenly this morning, so my wife called the ambulance."
},
"rep1": {
"t": "No ifs, ands, or buts."
},
"rep2": {
"t": "Today is a sunny day in Gotham."
},
"name": {
"t": "A watch."
},
"amr": {
"t": "Puh-tuh-kuh, puh-tuh-kuh, puh-tuh-kuh. Quick and even."
},
"easy": {
"ok": 1,
"r": "Closes both eyes at once."
},
"hard": {
"ok": 1,
"r": "Points up, then down."
}
}
},
"global": {
"g": "Aphasia",
"n": "Global aphasia",
"les": "Whole perisylvian region: complete left MCA (M1) or carotid occlusion",
"why": "Everything fails. A single recurring syllable, often said with real intonation, may be all that is left.",
"row": [
"Nearly absent",
"Poor",
"Poor",
"Poor",
"Poor",
"Poor"
],
"l": {
"talk": {
"t": "Tan… tan tan. Tan."
},
"rep1": {
"t": "Tan… tan."
},
"rep2": {
"t": "Uh… tan tan tan."
},
"name": {
"t": "Tan."
},
"easy": {
"ok": 0,
"r": "Looks at you. May copy if you show the action, which is not comprehension."
},
"hard": {
"ok": 0,
"r": "No response."
}
}
},
"broca": {
"g": "Aphasia",
"n": "Broca aphasia",
"les": "Left inferior frontal gyrus with underlying white matter: MCA superior division",
"why": "Content words survive, grammar does not. Effortful, halting, with misshapen sounds (apraxia of speech). The patient hears the errors and is frustrated.",
"row": [
"Non-fluent, effortful",
"Mostly kept",
"Poor",
"Impaired",
"Impaired, worse aloud",
"Impaired"
],
"l": {
"talk": {
"t": "Uh… wife. Car. Uh, hos… hospital. Arm… no good."
},
"rep1": {
"t": "No… if. Uh… but."
},
"rep2": {
"t": "Day… sun… sunny. Uh, Goth… Gotham."
},
"name": {
"t": "W… w… watch."
},
"easy": {
"ok": 1,
"r": "Closes both eyes at once."
},
"hard": {
"ok": 0.5,
"r": "Points up, then stops. Long or grammatically complex commands are where comprehension breaks."
}
}
},
"wernicke": {
"g": "Aphasia",
"n": "Wernicke aphasia",
"les": "Left posterior superior temporal gyrus: MCA inferior division",
"why": "Normal melody and speed, no meaning. Real words in the wrong place, plus invented ones. The patient does not notice.",
"row": [
"Fluent, empty, paraphasic",
"Poor",
"Poor",
"Poor",
"Poor",
"Poor"
],
"l": {
"talk": {
"t": "Well, I was over by the trimmer, and the other one came round, so I flammed it, you know, and they were all tellering the best of it."
},
"rep1": {
"t": "Oh yes, the ibs were in the butter, all of them."
},
"rep2": {
"t": "Right, the sunder went to the gothers, and today it was fine."
},
"name": {
"t": "That's the tacker, the one you tick it round with."
},
"easy": {
"ok": 0,
"r": "Keeps talking. \"Yes, that was Tuesday.\""
},
"hard": {
"ok": 0,
"r": "Smiles and nods, does nothing."
}
}
},
"conduction": {
"g": "Aphasia",
"n": "Conduction aphasia",
"les": "Left supramarginal gyrus, superior temporal gyrus and the white matter under them: distal MCA inferior division",
"why": "Repetition is much worse than speech or comprehension. The patient hears each slip and homes in on the word, step by step.",
"row": [
"Fluent, with sound errors and self-correction",
"Kept",
"Poor, out of proportion",
"Impaired",
"Kept for meaning, errors aloud",
"Often misspelt"
],
"l": {
"talk": {
"t": "I was in the kitchen, and my hand went nung… nump… numb. So my wife called the amblits… amblience… ambulance."
},
"rep1": {
"t": "No its… no ifs, and, or… bups… or bufs… No. I know it."
},
"rep2": {
"t": "Today is a funny… a sunny day in Goffam… Goth… Gotham."
},
"name": {
"t": "A wotch… a watts… a watch."
},
"easy": {
"ok": 1,
"r": "Closes both eyes at once."
},
"hard": {
"ok": 1,
"r": "Points up, then down."
}
}
},
"tcm": {
"g": "Aphasia",
"n": "Transcortical motor aphasia",
"les": "Left medial or dorsolateral frontal lobe: left ACA, or ACA-MCA watershed",
"why": "Hardly any spontaneous speech, then a perfect repetition. The gap between the two makes the diagnosis.",
"row": [
"Non-fluent, long delays",
"Kept",
"Kept",
"Slow, often correct",
"Kept",
"Sparse"
],
"l": {
"talk": {
"t": "(several seconds pass) Arm… weak."
},
"rep1": {
"t": "No ifs, ands, or buts."
},
"rep2": {
"t": "Today is a sunny day in Gotham."
},
"name": {
"t": "(pause) Watch."
},
"easy": {
"ok": 1,
"r": "Closes them after a pause."
},
"hard": {
"ok": 1,
"r": "Points up, waits, then points down."
}
}
},
"tcs": {
"g": "Aphasia",
"n": "Transcortical sensory aphasia",
"les": "Left temporo-parieto-occipital junction, outside Wernicke area: MCA-PCA watershed or PCA",
"why": "Sounds like Wernicke aphasia until you ask for repetition, which is perfect and not understood.",
"row": [
"Fluent, vague, empty",
"Poor",
"Kept, sometimes echoing",
"Poor",
"Aloud, without understanding",
"Poor"
],
"l": {
"talk": {
"t": "The thing was there with the thing, and we did the thing with the people, you know, for the thing."
},
"rep1": {
"t": "No ifs, ands, or buts."
},
"rep2": {
"t": "Today is a sunny day in Gotham."
},
"name": {
"t": "That's the thing, for the thing."
},
"easy": {
"ok": 0,
"r": "Echoes \"Close your eyes\" and keeps them open."
},
"hard": {
"ok": 0,
"r": "Repeats the command, does nothing."
}
}
},
"mixed": {
"g": "Aphasia",
"n": "Mixed transcortical aphasia",
"les": "Watershed cortex around an intact perisylvian island: carotid occlusion or global low flow",
"why": "\"Isolation of the speech area.\" No speech of their own, no comprehension, but they echo you.",
"row": [
"Absent, except echoing",
"Poor",
"Kept",
"Poor",
"Poor",
"Poor"
],
"l": {
"talk": {
"t": "What brought you in today."
},
"rep1": {
"t": "No ifs, ands, or buts."
},
"rep2": {
"t": "Today is a sunny day in Gotham."
},
"name": {
"t": "What is this called."
},
"easy": {
"ok": 0,
"r": "Echoes the words, eyes stay open."
},
"hard": {
"ok": 0,
"r": "No response."
}
}
},
"anomic": {
"g": "Aphasia",
"n": "Anomic aphasia",
"les": "Poorly localising: anywhere in the language network. Common as other aphasias recover",
"why": "Fluent, grammatical speech that stalls at nouns and talks around them.",
"row": [
"Fluent, word-finding pauses",
"Kept",
"Kept",
"Impaired",
"Mostly kept",
"Word-finding gaps"
],
"l": {
"talk": {
"t": "I was getting the… oh, what's it called… the thing you boil water in. And I dropped it."
},
"rep1": {
"t": "No ifs, ands, or buts."
},
"rep2": {
"t": "Today is a sunny day in Gotham."
},
"name": {
"t": "It's a… you wear it on your wrist. It tells the time."
},
"easy": {
"ok": 1,
"r": "Closes both eyes at once."
},
"hard": {
"ok": 1,
"r": "Points up, then down."
}
}
},
"umn": {
"g": "Dysarthria",
"n": "Unilateral upper motor neuron dysarthria",
"les": "One corticobulbar tract: motor cortex, corona radiata, genu, peduncle or base of the pons",
"why": "Slow and slurred, consonants blunted, a little strained and quiet. Usually mild, with a central facial droop.",
"row": [
"Fluent",
"Kept",
"Words correct, sounds distorted",
"Kept",
"Kept",
"Kept"
],
"l": {
"talk": {
"t": "My speech went funny this morning. I know what I want to say."
},
"rep1": {
"t": "No ifsh, andzh, or butsh."
},
"rep2": {
"t": "Today izh a shunny day in Gofam."
},
"name": {
"t": "A wash."
},
"amr": {
"t": "Puh-tuh-kuh, puh-tuh-kuh. Slow but regular."
},
"easy": {
"ok": 1,
"r": "Closes both eyes at once."
},
"hard": {
"ok": 1,
"r": "Points up, then down."
}
}
},
"spastic": {
"g": "Dysarthria",
"n": "Spastic dysarthria (pseudobulbar)",
"les": "Both corticobulbar tracts: bilateral lacunes, or a second stroke on the other side",
"why": "Very slow, low, strained and effortful, with little pitch change. Look for a brisk jaw jerk and emotional lability.",
"row": [
"Fluent",
"Kept",
"Words correct, sounds distorted",
"Kept",
"Kept",
"Kept"
],
"l": {
"talk": {
"t": "My speech went funny this morning. I know what I want to say."
},
"rep1": {
"t": "No ifsh, andzh, ow budsh. (slow, strained)"
},
"rep2": {
"t": "Doday izh a shunny day in Gofam. (slow, strained)"
},
"name": {
"t": "A wash. (slow, strained)"
},
"amr": {
"t": "Buh… duh… guh. Very slow, regular."
},
"easy": {
"ok": 1,
"r": "Closes both eyes at once."
},
"hard": {
"ok": 1,
"r": "Points up, then down."
}
}
},
"ataxic": {
"g": "Dysarthria",
"n": "Ataxic dysarthria",
"les": "Superior cerebellum (SCA territory) or its outflow",
"why": "Scanning: each syllable gets equal weight, but length and loudness jump about. Rapid syllables lose their rhythm.",
"row": [
"Fluent",
"Kept",
"Words correct, sounds distorted",
"Kept",
"Kept",
"Kept"
],
"l": {
"talk": {
"t": "My speech went funny this morning. I know what I want to say."
},
"rep1": {
"t": "NO ifs… ANDS, or… BUTS. (uneven length and loudness)"
},
"rep2": {
"t": "To-DAY is… a SUN-ny… DAY in GO-tham. (uneven length and loudness)"
},
"name": {
"t": "A… WATCH."
},
"amr": {
"t": "PUH-tuh… kuh, puh-TUH-kuh. The rhythm is uneven."
},
"easy": {
"ok": 1,
"r": "Closes both eyes at once."
},
"hard": {
"ok": 1,
"r": "Points up, then down."
}
}
},
"flaccid": {
"g": "Dysarthria",
"n": "Flaccid dysarthria, vagal",
"les": "Nucleus ambiguus or vagus nerve: lateral medulla",
"why": "Hoarse, breathy and wet, with air through the nose. B drifts toward M, and D toward N.",
"row": [
"Fluent",
"Kept",
"Words correct, sounds distorted",
"Kept",
"Kept",
"Kept"
],
"l": {
"talk": {
"t": "My speech went funny this morning. I know what I want to say."
},
"rep1": {
"t": "No ifs, anz, or muts. (hoarse, breathy)"
},
"rep2": {
"t": "Tonay is a sunny nay in Ngotham. (hoarse, breathy)"
},
"name": {
"t": "A watch. (hoarse, breathy)"
},
"amr": {
"t": "Puh-tuh-kuh, puh-tuh-kuh. Weak, breathy, air through the nose."
},
"easy": {
"ok": 1,
"r": "Closes both eyes at once."
},
"hard": {
"ok": 1,
"r": "Points up, then down."
}
}
},
"labial": {
"g": "Dysarthria",
"n": "Dysarthria from facial palsy",
"les": "Facial nucleus or fascicle: lateral or caudal pons",
"why": "Lip sounds fail (P, B, M). In puh-tuh-kuh, the \"puh\" is the weak one. Voice is normal.",
"row": [
"Fluent",
"Kept",
"Words correct, sounds distorted",
"Kept",
"Kept",
"Kept"
],
"l": {
"talk": {
"t": "My speech went funny this morning. I know what I want to say."
},
"rep1": {
"t": "No iths, ands, or vuts."
},
"rep2": {
"t": "Today is a sunny day in Gotham. (few lip sounds, so nearly normal)"
},
"name": {
"t": "A watch."
},
"amr": {
"t": "Fuh-tuh-kuh. Only \"puh\" fails."
},
"easy": {
"ok": 1,
"r": "Closes both eyes at once."
},
"hard": {
"ok": 1,
"r": "Points up, then down."
}
}
},
"lingual": {
"g": "Dysarthria",
"n": "Dysarthria from tongue weakness",
"les": "Hypoglossal nucleus or fascicle: medial medulla",
"why": "Tongue sounds fail (T, D, L, S, K). In puh-tuh-kuh, the \"puh\" stays crisp. Voice is normal.",
"row": [
"Fluent",
"Kept",
"Words correct, sounds distorted",
"Kept",
"Kept",
"Kept"
],
"l": {
"talk": {
"t": "My speech went funny this morning. I know what I want to say."
},
"rep1": {
"t": "No ifth, andth, ow buth."
},
"rep2": {
"t": "Thothay ith a thunny thay in Ghotham."
},
"name": {
"t": "A wath."
},
"amr": {
"t": "Puh-thuh-khuh. \"Puh\" stays crisp."
},
"easy": {
"ok": 1,
"r": "Closes both eyes at once."
},
"hard": {
"ok": 1,
"r": "Points up, then down."
}
}
},
"aprosodia": {
"g": "Other",
"n": "Motor aprosodia",
"les": "Right inferior frontal region: right MCA superior division",
"why": "Words and grammar are intact, but the melody is gone. Families may say the patient sounds cold or depressed.",
"row": [
"Fluent, flat",
"Kept, may miss tone of voice",
"Words kept, melody lost",
"Kept",
"Kept",
"Kept"
],
"l": {
"talk": {
"t": "I am fine. There is nothing wrong with my arm. I am so happy to see you."
},
"rep1": {
"t": "No ifs, ands, or buts."
},
"rep2": {
"t": "Today is a sunny day in Gotham."
},
"name": {
"t": "A watch."
},
"amr": {
"t": "Puh-tuh-kuh, puh-tuh-kuh, puh-tuh-kuh. Quick and even."
},
"easy": {
"ok": 1,
"r": "Closes both eyes at once."
},
"hard": {
"ok": 1,
"r": "Points up, then down."
}
}
},
"mute": {
"g": "Other",
"n": "Anarthria (locked-in)",
"les": "Both corticobulbar tracts in the base of the pons",
"why": "No sound at all, with language fully intact. Ask yes or no questions and agree an eye code first.",
"row": [
"No speech",
"Kept, answers with the eyes",
"No speech",
"By spelling with an eye code",
"Kept",
"Not possible without an aid"
],
"l": {
"talk": {
"t": ""
},
"rep1": {
"t": ""
},
"rep2": {
"t": ""
},
"name": {
"t": ""
},
"easy": {
"ok": 1,
"r": "Closes both eyes. Blinking is spared."
},
"hard": {
"ok": 1,
"r": "Looks up, then down."
}
}
},
"alexia": {
"g": "Other",
"n": "Alexia without agraphia",
"les": "Left occipital lobe with the splenium or posterior fusiform gyrus",
"why": "Speech is normal. Reading fails on single words, and writing is kept.",
"row": [
"Normal",
"Kept",
"Kept",
"Kept, colours may fail",
"Fails on single words",
"Kept"
],
"l": {
"talk": {
"t": "I can write, but I can't read it back. The words don't look like words."
},
"rep1": {
"t": "No ifs, ands, or buts."
},
"rep2": {
"t": "Today is a sunny day in Gotham."
},
"name": {
"t": "A watch."
},
"amr": {
"t": "Puh-tuh-kuh, puh-tuh-kuh, puh-tuh-kuh. Quick and even."
},
"easy": {
"ok": 1,
"r": "Closes both eyes at once."
},
"hard": {
"ok": 1,
"r": "Points up, then down."
}
}
},
"gerstmann": {
"g": "Other",
"n": "Agraphia of Gerstmann syndrome",
"les": "Left angular gyrus and the white matter under it",
"why": "Speech is normal in the pure form. Writing and arithmetic fail, and reading is kept.",
"row": [
"Normal",
"Kept",
"Kept",
"Kept, except fingers",
"Kept when pure",
"Impaired"
],
"l": {
"talk": {
"t": "I can't work out my change, and I can't write my own name."
},
"rep1": {
"t": "No ifs, ands, or buts."
},
"rep2": {
"t": "Today is a sunny day in Gotham."
},
"name": {
"t": "A watch."
},
"amr": {
"t": "Puh-tuh-kuh, puh-tuh-kuh, puh-tuh-kuh. Quick and even."
},
"easy": {
"ok": 1,
"r": "Closes both eyes at once."
},
"hard": {
"ok": 1,
"r": "Points up, then down."
}
}
},
"drowsy": {
"g": "Other",
"n": "Drowsy patient",
"les": "Paramedian thalami or rostral midbrain",
"why": "Attention fails before language can be judged. Rouse the patient and retest before calling it aphasia.",
"row": [
"Sparse, drifts off",
"Untestable at this level of arousal",
"Not reliable, trails off",
"Not reliable",
"Not testable",
"Not testable"
],
"l": {
"talk": {
"t": "Uh… I'm at my sister's…"
},
"rep1": {
"t": "No ifs… and…"
},
"rep2": {
"t": "Today is… sunny."
},
"name": {
"t": "(pause) Watch."
},
"easy": {
"ok": 0.5,
"r": "They were already closing. Not a reliable answer."
},
"hard": {
"ok": 0,
"r": "Rouses, then sleeps. Not evidence of aphasia."
}
}
},
"drowsyvis": {
"g": "Other",
"n": "Drowsy patient with hallucinations",
"les": "Paramedian thalami or rostral midbrain",
"why": "Attention fails before language can be judged. Rouse the patient and retest before calling it aphasia.",
"row": [
"Sparse, drifts off",
"Untestable at this level of arousal",
"Not reliable, trails off",
"Not reliable",
"Not testable",
"Not testable"
],
"l": {
"talk": {
"t": "There are children… on the curtain."
},
"rep1": {
"t": "No ifs… and…"
},
"rep2": {
"t": "Today is… sunny."
},
"name": {
"t": "(pause) Watch."
},
"easy": {
"ok": 0.5,
"r": "They were already closing. Not a reliable answer."
},
"hard": {
"ok": 0,
"r": "Rouses, then sleeps. Not evidence of aphasia."
}
}
}
},
"env": {
"ask-talk": "00089960004533024244323321332110000000000",
"ask-rep1": "0005697001331103320012333431000000000000000468865530143100110000066543432220121100012100000000",
"ask-rep2": "000569800133110432111333343100000000000000039837543102333212444421432212430122231000000000000000",
"ask-name": "00168873643033221002322101000000000",
"ask-easy": "0001068762114304333110112100000000",
"ask-hard": "0001286512323221245421110100000001498765231200023332100000000000",
"ask-amr": "00054379650044012420012100000000007731166400232110000673103655621252330014432101000000000",
"normal-talk": "000148200145454255643122226623543332201631114444552111000000118643564521257542000006654102310133342123111100011000000000",
"normal-rep1": "0002356675115510100244444310145310564100011000000000",
"normal-rep2": "00019218675203112122454531055431232025676200111111000000000",
"normal-name": "00024853465543100100000000000",
"normal-amr": "000102674021554004542000454023541015430001441012442001432110000000000",
"global-talk": "0001101565553332000000000000000000000010066664211344322210000000000000010136655433210000000000",
"global-rep1": "000110157655433200000000000000000011016655543320000000000",
"global-rep2": "00012566653220000000000000000000000001014766420145544101244322110000000000",
"global-name": "00011015655543321000000000",
"broca-talk": "000024555532100000000000000000012377665431000000000000000000000000012011555543332200000000000000001256521115665322110100000000000000122156541110464453220000000000000000000000035555553333000000000000000001246676400355431100000000000",
"broca-rep1": "000013446554421100000000000000000001247642000000000000000000000000024555431100000000000000001126655431000000000000",
"broca-rep2": "000103576544321000000000000000000001221147654332000000000000001112775444321000000000000000000000012565411035533221000000000000000000017555420023322222000000000",
"broca-name": "0001257654321000000000000000014665543110000000000000001257755532001000000000000",
"wernicke-talk": "00001654432005543155320488522741254423202213465433210014634101562685235442000444553245544322210234530443000013445544213200001355544333210000056438533650035665430020144333222221210033112111001000000000000",
"wernicke-rep1": "0000478532285311210131006872111155555100454233200035543221012110000000000",
"wernicke-rep2": "0001267763100332224655457524541123204661332111100002540141176542221311000643321110000000000",
"wernicke-name": "000137630220602125540034210000547654202062046112444444311342100000000000",
"conduction-talk": "000016662772144423000240122321000000354136533000333332102431023333211100000000000123677643012100000000001347666433200000000000001176544655312564310000354310320023444122110001100000000000267754255343210010000000000001467542367433210010000000000",
"conduction-rep1": "0002346765433200000000000000001235666411431011003421024432100000000000001268652000010000000000001356651066531000000000000000000012356543004433343321111001000000000",
"conduction-rep2": "000016515656413214200047533210000000000002521215645312544212310345630012211110000000000010368655431000000000000001766542004433221000000000",
"conduction-name": "0002585366553200000000000000013683465543100110000000000024852565542100100000000000",
"tcm-talk": "000000000000000000000000000000000000000000000000000000000355544443221000000000000000000000000000000000000125965432001100000000000",
"tcm-rep1": "000234676630353001000344434110355202652100011000000000",
"tcm-rep2": "0000029228674204212222145453115543123203567620021111100000000000",
"tcm-name": "000000000000000000000000000000000001257755532001000000000000",
"tcs-talk": "0000064000564444377321165567741450003200004443221000003542432004774104200044444325200200012200121100013544444321000341210003321000000000000",
"tcs-rep1": "000235667511551010024444431024202652100011000000000",
"tcs-rep2": "0001921767521311212245454105543123202567410021110000000000",
"tcs-name": "0001277402204202544310056343001432111000000000",
"tcs-easy": "000001778621126412443221100000000000",
"mixed-talk": "0001268300036873011431244212331343221000000000000",
"mixed-rep1": "00023477663035301100244444210145310564100011000000000",
"mixed-rep2": "00000292286742131121214544311554312310356752002111110000000000",
"mixed-name": "000125860153104621001355431100000000000",
"mixed-easy": "0001014878411145304443221100000000000",
"anomic-talk": "00013665372100555333332014321000000000000000000001368853257112510012554321100000000000000000710174443245101556554311466524430232100000000244103442012444310012210011000000000",
"anomic-rep1": "0002356675115510100244444310145310564100011000000000",
"anomic-rep2": "00019218675203112122454531055431232025676200111111000000000",
"anomic-name": "000495021168743220000000000000000001135532766655510355435531156410111000000640011465421104011144432111100000000000",
"umn-talk": "0001123554321221000122221110014431000002444332211004411102333344321100000000000035333445555421264004443112444100121111123322210000000000000000",
"umn-rep1": "000122345555410133100000002232332110034200035421000000000000000",
"umn-rep2": "000110136311654321014211211111233332100443321122100235641000101111000000000",
"umn-name": "0000125642234543211100000000000000",
"umn-amr": "000111015542011344300044320000343201124320002432100001432001023321000133211000000000000",
"spastic-talk": "00012234555554321121100000332222011110003555410000000004455453333310043163111111035544554332211000000000000000003554555556555555421146654210344552112443344330004211111112333221110000000000000000000",
"spastic-rep1": "00012344557655566400256300000000134444443311100144521001454431100000100000000000",
"spastic-rep2": "00001110576421185555320024421002121112134434433100354444321223100023445432100011001221111000000000",
"spastic-name": "000011157863223465444322211000000000000000",
"spastic-amr": "00001221035644410374553101543222000454443104433310003543210000034334410043222200003443321000000000000000",
"ataxic-talk": "00001122454443221111111000003443320000001146554310000000003766555433431022011355666766332110000000000000000012212222222233320125775100145553112345454100012332221332100000000000000000",
"ataxic-rep1": "00001122234444443200157620000000133344421000035410067753100000011000000000000",
"ataxic-rep2": "00000002892123232101321112112122653111015433113441001455556642100000000000000000000000",
"ataxic-name": "000011234421238765653320000000000000000000",
"ataxic-amr": "000221375103125665410045300000255542001133220013200014420112100011565543221110000000000000",
"flaccid-talk": "0001234333320000002222200000013453000000234454322003410014644334321000000000000133445654455312430023431123332000200000322211000000000000000",
"flaccid-rep1": "00011245434410243000000023322344300023345564210000000000000000",
"flaccid-rep2": "0000001444445443202301100012334344422210013444422221000100000000000000",
"flaccid-name": "000112463226332211000000000000000",
"flaccid-amr": "000221146441012444300344100024430002433000432200002443000023321000233211100000000000",
"labial-talk": "000124765412210033210220146410000056544322115311144445522110000000000555556676731573025541245540001222134432110000000000000",
"labial-rep1": "000234666630353001001343334110254202653100010000000000",
"labial-rep2": "0000029228674204212222145453115543123203567620021111100000000000",
"labial-name": "000247733665432100110000000000",
"labial-amr": "0001018751024551014431000554301044200243200003544201033310003332100000000000",
"lingual-talk": "00012356642000001222200014553000003554443204610024445654422100000000000364555667652374100045521245652000034123125433221100000000000000",
"lingual-rep1": "000123466675015410000034444223220044410365410000000000000000",
"lingual-rep2": "0001114973276641042021000045444320454321332035665200110111100000000000",
"lingual-name": "0001268523665432210000000000000",
"lingual-amr": "000110267530036531135431000255200454110443210001443100034442000044321100000000000",
"aprosodia-talk": "0000025434454200055444322220005863241145541001444214654543314300353333300344421000000000244544222216754111342001100121221121101221100000000000",
"aprosodia-rep1": "00023476664035300100244334310145310564100011000000000",
"aprosodia-rep2": "00000292176752131121113434311553312320245652001111100000000000",
"aprosodia-name": "00024763465543100100000000000",
"aprosodia-amr": "000102564022453003532000343012431014320001431012331001332100000000000",
"alexia-talk": "00012553001765435655531000672045300104553001243342520025443100000000001852257776412101765301255100144310012344433211002221000000000",
"alexia-rep1": "0002356675115510100244444310145310564100011000000000",
"alexia-rep2": "00019218675203112122454531055431232025676200111111000000000",
"alexia-name": "00024853465543100100000000000",
"alexia-amr": "000102674021554004542000454023541015430001441012442001432110000000000",
"gerstmann-talk": "00001563001466301148720236630345430232354432211110000036620553000054430001266553013444202443433333332111100000000000",
"gerstmann-rep1": "0002356675115510100244444310145310564100011000000000",
"gerstmann-rep2": "00019218675203112122454531055431232025676200111111000000000",
"gerstmann-name": "00024853465543100100000000000",
"gerstmann-amr": "000102674021554004542000454023541015430001441012442001432110000000000",
"drowsy-talk": "000113665543210000000000000000000000000000002666643540355443100105521000211222100000000000",
"drowsy-rep1": "00012345677654003541000000000000000000000000000000000013555533211000000000",
"drowsy-rep2": "00011103631586543102322100000000000000000000000000000000132115774454321000000000",
"drowsy-name": "0000000000000000000000000000000001123676554310000000000000000",
"drowsyvis-talk": "00011167655775201212155433002332211000000000000000000000124765537000115655202332221000000000",
"drowsyvis-rep1": "00012345677654003541000000000000000000000000000000000013555533211000000000",
"drowsyvis-rep2": "00011103631586543102322100000000000000000000000000000000132115774454321000000000",
"drowsyvis-name": "0000000000000000000000000000000001123676554310000000000000000"
}
};
