const dust = {
  id: 'dust',
  title: 'Red Dust Rising',
  initial: {
    Negotiation: 30,
    Engineering: 30,
    Nerve: 30,
    Standing: 30
  },
  chapters: [
    {
      title: 'The Limestone Rim',
      text: () =>
        `The Ford lorry coughs to a halt on the lip of Wadi Al-Hamra just as the sun clears the eastern escarpment. Red dust settles over your brass transit, your canvas field-bag, and the sweat-stained collar of your khaki shirt. Two days' rough track from the railhead, the Mandate frontier looks less like a map and more like an anvil.\n\n` +
        `Below the rim, **Camp Four** squats beside a dry gravel wash: three canvas mess-tents, a stack of riveted casing pipe, and a timber derrick that has not yet bitten into rock. Near the date palms at the bend of the wadi lies **Ain Al-Qadim**, the ancient stone-lined well where Sheikh Rashid's herdsmen are already watering thirty camels before the heat climbs.\n\n` +
        `Arthur Pendelton, the Anglo-Levant Petroleum Syndicate's camp superintendent, meets you by the running board with a rolled blueprint under one arm. His eyes are bloodshot from three nights of quinine and telegraph ciphers. "London wants the preliminary log before noon," he says, barely waiting for your boots to hit the gravel. "If the anticline holds, we spud Rig Two by Monday. Keep it simple, engineer—rock depth, water table, boundary cairns."\n\n` +
        `Two hundred yards beyond the eastern cairn, a pale blue Fiat tourer sits idling in the scrub. Beside it, a man in a cream linen suit is squinting through a surveyor's level toward your derrick. Pendelton spits into the dust. "Vittorio Bellini. Mediterranean Mineral Consortium. He's been sniffing around the Sheikh's coffee tent since Tuesday."\n\n` +
        `You spend three hours on the limestone bench with your clinometer, core samples, and the logbook from the earlier wildcatting crew. By ten o'clock, the numbers refuse to lie—and they are far uglier than Pendelton's blueprint suggests. The oil-bearing fold does not sit safely below an impermeable cap. A shattered fault-zone links the deep **olive-shale seam** directly to Ain Al-Qadim's sweet-water aquifer. Drive a careless steam-bore without heavy double casing, and brine and crude will bleed straight into the tribe's only dry-season well.\n\n` +
        `At the edge of the palms, Sheikh Rashid's water-warden, **Nasser**, stands leaning on a camel stick, watching your survey umbrella with quiet, unblinking patience. Inside the mess-tent, Pendelton is already sharpening his indelible pencil for the morning cable.`,
      choices: [
        {
          label: 'Disclose the fault-zone risk openly to both Pendelton and Nasser before filing the log.',
          win: {
            text:
              `You walk down to the palms first, bringing Nasser back to the mess-tent table before Pendelton can seal the dispatch pouch. You lay out the core-tray and trace the fractured limestone with your pencil.\n\n` +
              `Pendelton's jaw tightens until a muscle jumps beneath his cheek, while Nasser studies the dark oil-stain on the chalky sample for a long, silent minute. "You speak straight," the water-warden says at last. Pendelton mutters that you have just doubled the cost of the season—but neither man can pretend the danger is invisible.`,
            delta: { Negotiation: 6, Standing: 4, Nerve: -2 },
            set: ['disclosed_openly']
          }
        },
        {
          label: 'File the aquifer warning privately to Pendelton alone, keeping it off the public camp log.',
          win: {
            text:
              `You wait until the mess-tent clears, then slide a single folded sheet across Pendelton's camp desk—marked confidential in red ink. The public log lists only depths, dip angles, and casing estimates.\n\n` +
              `Pendelton reads your figures twice, then locks the sheet inside his tin dispatch box. "Good," he says softly. "London hates panic, and the Sheikh's people don't need ammunition before we've even rigged the boilers. We'll handle the engineering quietly." You have bought the company room to manoeuvre, though Nasser's eyes follow you all afternoon.`,
            delta: { Engineering: 6, Standing: 5, Negotiation: -3 },
            set: ['filed_privately']
          }
        },
        {
          label: 'Omit the aquifer link from the morning log while you quietly check Bellini’s boundary stakes.',
          win: {
            text:
              `You enter only the surface bearings in the camp ledger, then slip out along the scree slope with your prismatic compass while the crew breaks for tea. Down by the eastern wash, Bellini's fresh cedar stakes are driven twelve paces closer to the well than the Mandate treaty allows.\n\n` +
              `You pocket two of his brass-numbered tags as proof and sketch his sight-lines onto your cuff. It is a dangerous game—hiding a fault-line buys you time, not safety—but you now know the Italian is measuring more than grazing land.`,
            delta: { Nerve: 6, Engineering: 4, Standing: -4 },
            set: ['concealed_survey']
          }
        },
        {
          label: '[Nerve 35] March straight to Bellini’s Fiat and challenge his bearings before filing anything.',
          check: ['Nerve', 35],
          win: {
            text:
              `You stride across the scrub with your transit over your shoulder and plant it squarely beside Bellini's tripod. Caught off guard, the Italian concedes the eastern cairn and pulls back to the ridge.`,
            delta: { Nerve: 6, Standing: 4 },
            set: ['confronted_bellini']
          },
          lose: {
            text:
              `You march across the scrub with your transit over your shoulder, determined to rattle Bellini before noon. Instead, the Italian offers you a silver cigarette case, glances at your dusty boots, and calmly reads off the Mandate Gazette's boundary coordinates from memory.\n\n` +
              `Pendelton watches from the rim as you walk back empty-handed, your collar soaked through. Still, standing three feet from Bellini's running board taught you one useful thing: his rig lorries are already staged at the Wadi Musa ford.`,
            delta: { Nerve: 4, Standing: -3 },
            set: ['confronted_bellini']
          }
        }
      ]
    },
    {
      title: 'The Dry-Season Gauge',
      text: s => {
        const opening = s.flags.disclosed_openly
          ? `Three days after your frank briefing at the mess-tent, the camp runs on eggshells. Pendelton barely nods when you pass him on the boardwalk, yet Nasser's herdsmen have stopped shadowing your rod-men along the ridge.`
          : s.flags.filed_privately
            ? `Three days into the rig-up, your private memo remains locked in Pendelton's tin box. Foreman Saleh has begun hauling boiler-wood, and every time the steam-pump coughs to life, you feel the weight of what you did not tell the tribe.`
            : s.flags.concealed_survey
              ? `Three days on, the fault-zone remains your secret, tucked into the back pocket of your field-book beside Bellini's stolen brass tags. Every clank of the derrick crown-block reminds you how thin the limestone crust really is.`
              : `Three days after your sharp encounter at Bellini's Fiat, the whole camp has heard you tried to face the Italian down on his own ground. Pendelton treats you with brisk suspicion, and Foreman Saleh watches you as if waiting to see whether you have steel or only noise.`;

        return (
          `${opening}\n\n` +
          `At dawn on the fourth day, trouble arrives in a wooden bucket. **Ain Al-Qadim** has dropped two full inches overnight—not enough to dry the trough, but enough to leave a pale salt-crust along the stone coping. Within an hour, Nasser is at the camp perimeter with six mounted men, his rifle slung across his saddlebow.\n\n` +
          `"Your iron throat drinks the spring," Nasser calls out, pointing toward the Syndicate's suction hose coiled in the lower sump. "Yesterday the camels drank clear. Today the bucket scrapes mud."\n\n` +
          `Pendelton steps onto the plank walkway beside the boiler-house, wiping grease from his spectacles. "Nonsense," he snaps for the benefit of the drilling crew. "It's late May. Every spring in this wadi drops before the hot winds. Tell him the company has a signed water-draw clause for camp operations—and I need full steam pressure by midday to test the rotary table."\n\n` +
          `Foreman Saleh looks from Pendelton's red face to your brass gauge-rod. If the sump really is pulling directly from the well's feeder vein, full boiler pressure could collapse the sweet-water lens before the week is out. Yet shutting down the boilers without proof will bring London's wrath down on your head—and Bellini's scouts are watching through field glasses from the northern bluff.`
        );
      },
      choices: [
        {
          label: '[Engineering 34] Run a 24-hour piezometer drawdown test on both the well and the rig sump.',
          check: ['Engineering', 34],
          win: {
            text:
              `You rig two makeshift standpipes with waxed canvas and mercury manometers, forcing both Pendelton and Nasser to wait a full turn of the clock while you log the recovery curves every hour.\n\n` +
              `By midnight, the graph is unmistakable: every stroke of the boiler pump pulls Ain Al-Qadim down by three-quarters of an inch within forty minutes. Faced with inked numbers he cannot argue away, Pendelton reluctantly throttles the intake back to half-stroke, and Nasser lowers his rifle.`,
            delta: { Engineering: 8, Standing: 5 },
            set: ['proven_drawdown']
          },
          lose: {
            text:
              `You set up your standpipes in the noon glare, but a cracked rubber gasket on the sump gauge bleeds air all afternoon, skewing the pressure curve into useless zigzags.\n\n` +
              `By dusk, Pendelton loses patience and orders the boilers lit anyway, while Nasser rides back to the palms convinced your instruments are just another company trick.`,
            delta: { Engineering: 3, Standing: -4, Nerve: -2 }
          }
        },
        {
          label: 'Broker an alternating pumping schedule with Nasser’s water-watchers.',
          win: {
            text:
              `Instead of arguing geology in the sun, you draw a simple clock-face in the dust with your heel. The tribe waters the herds from dawn until two hours past noon; the Syndicate draws boiler water only in the cool of the evening, with a notched stick in the well to guarantee the floor never drops below four feet.\n\n` +
              `Pendelton grumbles that night-pumping slows the riggers, and Nasser insists on posting a boy beside the suction valve—but both sides accept the chalk line.`,
            delta: { Negotiation: 7, Standing: 3 },
            set: ['water_truce']
          }
        },
        {
          label: 'Authorise Pendelton’s full boiler draw and post armed guards on the flume.',
          win: {
            text:
              `You sign the camp water-order without blinking and nod to Saleh's two ex-corporals from the railhead. Within twenty minutes, Lee-Enfields are resting across the sandbags beside the suction flume.\n\n` +
              `Nasser does not fire a shot—he is too shrewd for a losing skirmish in daylight—but as he wheels his mare back toward the palms, he spits once into the dust. The boilers roar to full pressure, and the camp feels like a fort under siege.`,
            delta: { Nerve: 7, Standing: -5, Negotiation: -3 },
            set: ['guarded_flume']
          }
        },
        {
          label: 'Invite Nasser to inspect your original survey plates alongside the pump intake.',
          when: s => Boolean(s.flags.disclosed_openly),
          win: {
            text:
              `Because you spoke plainly on your first morning, Nasser does not wave your offer away. You lead him down into the timbered sump-pit and lay your original limestone cross-section beside the pulsing intake pipe.\n\n` +
              `He touches the wet shale with two fingers, then looks up at you. "You did not lie about the rock," he says quietly. Together you mark a brass depth-peg into the masonry—an honest line both camp and tribe can read at a glance.`,
            delta: { Negotiation: 8, Standing: 6 },
            set: ['nasser_trust']
          }
        }
      ]
    },
    {
      title: 'The Italian’s Offer',
      text: s => {
        const mood = s.flags.proven_drawdown
          ? `Your drawdown graphs have made you a quiet name around the campfires; even Pendelton's clerks treat your field-book with grudging care.`
          : s.flags.guarded_flume
            ? `Since you put rifles on the flume, nobody in the tribe comes within bowshot of Camp Four, and the night-watch doubles at dusk.`
            : s.flags.nasser_trust
              ? `Nasser's brass depth-peg in the sump has kept the peace for three straight days, though Pendelton mutters that you are half in the Sheikh's pocket.`
              : `The uneasy standoff at the well has left everyone in Wadi Al-Hamra jumpy, counting barrels and watching the horizon.`;

        return (
          `${mood}\n\n` +
          `On Friday evening, while Pendelton is down in the generator shed cursing a fouled magneto, a single lantern bobs up the footpath to your survey tent. **Vittorio Bellini** steps inside without knocking, shaking red dust from a cream silk scarf. Behind him, the desert night is cold and vast.\n\n` +
          `He sets a stitched leather satchel on your drafting table and opens the flap just enough for the lamplight to catch **two hundred gold sovereigns** in neat paper-wrapped rolls, alongside a fresh linen-backed map.\n\n` +
          `"Don't look so horrified, my young friend," Bellini murmurs, pouring two small glasses of grappa without asking. "Your Syndicate is broke in all the ways that matter. Pendelton is desperate to spud before the winter rains, and he doesn't care if he salts the Sheikh's well to do it. My consortium, on the other hand, has capital—and patience."\n\n` +
          `He taps his linen map with a manicured fingernail. According to his survey, the Syndicate's eastern corner-post sits six yards inside the boundary of Sheikh Rashid's ancestral tomb-line—an error that could void Pendelton's entire claim at tomorrow's **majlis**. "All I ask," Bellini says softly, "is your transit notes on the deep fracture—or simply your silence when I lay this map before the Sheikh."`
        );
      },
      choices: [
        {
          label: '[Negotiation 36] Play Bellini along to extract the name of his London backer and his drilling timetable.',
          check: ['Negotiation', 36],
          win: {
            text:
              `You lean back in your camp chair, leaving the grappa untouched, and ask him cleanly which London bank is underwriting a Mediterranean consortium on British Mandate soil. Flattered by what he takes for a fellow pragmatist, Bellini drops his voice.\n\n` +
              `Before he leaves, you know both the name of his Lombard Street syndicate and the exact date his rotary rigs leave Haifa. You promise nothing—only that you will "think on the boundary"—and watch him vanish into the dark with the best cards now in your pocket.`,
            delta: { Negotiation: 8, Nerve: 4 },
            set: ['bellini_leverage']
          },
          lose: {
            text:
              `You try to draw Bellini out with vague talk of casing costs and London backers, but the Italian has played this table in three empires. He reads your hesitation in half a minute, snaps the satchel shut, and smiles thinly.\n\n` +
              `"A pity," he says, stepping back into the night. "I thought you had the stomach for real work. Tomorrow, then, in front of the Sheikh." You are left with an empty tent and the uneasy sense that he measured you cleanly.`,
            delta: { Negotiation: 2, Standing: -5, Nerve: -3 }
          }
        },
        {
          label: 'Refuse the satchel flatly and order Bellini off the Syndicate’s survey line.',
          win: {
            text:
              `You close the leather flap with the tip of your brass scale-rule and push it back across the table. "Take your sovereigns and your linen map back to your Fiat, Signor Bellini. If you cross the boundary cairns again after dark, I'll have Saleh's watchmen escort you to the road."\n\n` +
              `Bellini's smile hardens into polite ice. He lifts his satchel, bows once, and disappears down the wash. You have made an enemy—and Pendelton, hearing the raised voices from the boardwalk, regards you with sudden, grudging respect.`,
            delta: { Standing: 7, Nerve: 4, Negotiation: -2 },
            set: ['refused_bribe']
          }
        },
        {
          label: 'Take his counter-map without committing, and pocket a "retainer" to buy time.',
          win: {
            text:
              `You slide two rolls of sovereigns into your locked instrument case and roll his linen map into your tube. "I don't sell my company cheap, Bellini," you say, keeping your voice level. "Give me until after the majlis to see which way the wind blows."\n\n` +
              `He laughs softly, pleased to have a hook in the Syndicate's own surveyor. The gold feels heavy as lead inside your cedar box—yet his boundary bearings are sharp, and you now hold both halves of the puzzle.`,
            delta: { Nerve: 6, Engineering: 3, Standing: -6 },
            set: ['took_retainer']
          }
        },
        {
          label: 'Trade him the shallow-sandstone logs while keeping the deep-aquifer fault to yourself.',
          when: s => Boolean(s.flags.concealed_survey),
          win: {
            text:
              `Since the deep fault never reached the camp ledger, nobody knows it exists except you. You copy out three pages of harmless shallow-sandstone readings and hand them over in exchange for Bellini's eastern boundary notes.\n\n` +
              `The Italian pockets the sheets thinking he has bought the keys to Wadi Al-Hamra, never guessing the trap waiting four hundred feet below the limestone.`,
            delta: { Negotiation: 6, Nerve: 5, Standing: -4 },
            set: ['traded_shallow_logs']
          }
        }
      ]
    },
    {
      title: 'The Friday Majlis',
      text: s => {
        const prelude = s.flags.bellini_leverage
          ? `Bellini glances at you twice as he takes his seat on the woven carpets, clearly wondering how much of last night's conversation you intend to repeat.`
          : s.flags.refused_bribe
            ? `Bellini's gaze slides past you like cold glass; he has not forgotten the lantern-lit dismissal in your tent.`
            : s.flags.took_retainer
              ? `The weight of Bellini's gold in your locked case seems to burn through your canvas pocket every time Sheikh Rashid looks your way.`
              : `Every faction in the wadi has brought its sharpest pencils and its oldest grievances to the carpet.`;

        return (
          `${prelude}\n\n` +
          `At midday, **Sheikh Rashid Al-Hamra** convenes the majlis beneath a vast black goat-hair tent pitched on the gravel terrace above the well. Brass coffee-pots hiss in the charcoal embers. On the Sheikh's right sits **Pendelton**, stiff in pressed khaki with the Syndicate's wax-sealed Mandate concession unrolled across his knees. On the left sits **Bellini**, flanked by two interpreters from Damascus. Behind the hearth, **Nasser** watches you with unreadable dark eyes.\n\n` +
          `The Sheikh speaks slowly, his voice carrying effortlessly over the wind snapping the tent ropes. "Two companies ask to drive iron into our limestone. One already drinks from our well. The other says our fathers' graves lie inside their pegs. Tell me, young engineer—why should either of you stay when the summer grows dry?"\n\n` +
          `Pendelton nudges your boot under the edge of the rug, signalling you to read out the company's legal bearings. Across the coals, Bellini rests one hand on his linen map, waiting for the moment to spring his boundary challenge. In this tent, engineering is no longer ink on paper—it is the difference between a treaty and a riot.`
        );
      },
      choices: [
        {
          label: '[Standing 38] Present the full geological cross-section and propose a joint tribal-company water trust.',
          check: ['Standing', 38],
          win: {
            text:
              `You step forward to the hearth and unroll your full cross-section—showing the oil fold, the fractured shale, and the exact depth where Ain Al-Qadim's sweet water sits. Then you propose a binding **Water Trust**: any oil bore must carry double steel-and-cement casing, with a tenth of the camp's royalties held against well repairs.\n\n` +
              `Pendelton sputters, caught flat-footed, while Bellini's boundary trick suddenly looks petty beside a real engineering safeguard. Sheikh Rashid inclines his head slowly. "Now," he says, "someone speaks of the water we actually drink."`,
            delta: { Standing: 8, Negotiation: 6 },
            set: ['trust_proposed']
          },
          lose: {
            text:
              `You unroll your cross-section and begin explaining the Water Trust, but Pendelton cuts across you before you finish the second sentence, dismissing your figures as "theoretical caution," while Bellini chuckles behind his hand.\n\n` +
              `Without the weight of the tent behind you, your proposal sounds like a clerk's daydream. Nasser looks away, and the Sheikh's face closes like a shutter.`,
            delta: { Standing: -4, Negotiation: 2, Nerve: -3 }
          }
        },
        {
          label: 'Challenge Bellini’s boundary bearings using triangulation from the ridge cairns.',
          win: {
            text:
              `Before Bellini can unroll his linen sheet, you ask him which magnetic declination he used for his eastern traverse. When his interpreter hesitates, you lay your own three-point triangulation from the Mandate ridge cairns across the carpet.\n\n` +
              `His "tomb-line error" evaporates under six lines of clean trigonometry—he measured from a displaced camel-marker, not the basalt bench. Bellini folds his map with tight, white knuckles as a murmur of amusement ripples around the hearth.`,
            delta: { Engineering: 7, Nerve: 4 },
            set: ['disputed_bellini_map']
          }
        },
        {
          label: 'Back Pendelton’s imperial concession deed and warn the Sheikh against rival speculators.',
          win: {
            text:
              `You stand squarely beside Pendelton, citing the Mandate High Commissioner's seal and warning the council that Bellini's consortium has neither railhead priority nor British consular backing.\n\n` +
              `Pendelton beams and claps your shoulder as the tent empties, yet Sheikh Rashid's parting gaze is cold as winter limestone. You have won the company's legal point and lost the goodwill of the wadi.`,
            delta: { Standing: 4, Nerve: 5, Negotiation: -5 },
            set: ['backed_concession']
          }
        },
        {
          label: 'Produce the sealed private memo to prove the Syndicate already budgeted for a cased, sealed wellhead.',
          when: s => Boolean(s.flags.filed_privately),
          win: {
            text:
              `You reach into your satchel and lay your dated, confidential memo from day one beside Pendelton's deed—forcing the superintendent either to honour the double-casing estimate in front of the Sheikh or admit he suppressed it.\n\n` +
              `Pendelton swallows hard and nods. Sheikh Rashid examines the red-ink date stamp, then looks up at you with sharp, sudden approval.`,
            delta: { Engineering: 6, Standing: 7 },
            set: ['cased_well_pledge']
          }
        }
      ]
    },
    {
      title: 'The Blowout at Rig Two',
      text: s => {
        const rigState = s.flags.trust_proposed || s.flags.cased_well_pledge
          ? `Foreman Saleh's crew has spent the last forty-eight hours hauling extra casing pipe from the railhead lorries—yet the deep bit was already turning when the night shift hit an unexpected pocket.`
          : `With the majlis adjourned in tense deadlock, Pendelton ordered Saleh's crew to drive the bit round the clock to prove the well before London lost patience.`;

        return (
          `${rigState}\n\n` +
          `Two nights later, at half-past midnight, the desert floor shudders under your cot. A low, tearing roar—like a goods train bursting through canvas—rolls across Camp Four.\n\n` +
          `You scramble out in your boots and braces to see **Rig Two** lit by swinging hurricane lamps. Sour gas and yellow brine are screaming out of the conductor pipe, whipping the crown-block cables like banjo strings. A snapped guy-wire lashes across the timber deck, showering sparks off the donkey-engine flywheel.\n\n` +
          `**Foreman Saleh** sprints toward you through the drifting yellow haze, his handkerchief tied over his mouth. "High-pressure pocket at three-eighty!" he shouts over the shriek of the casing head. "The cellar valve's jammed half-open! If the donkey-engine throws another spark into the sump, the whole rig goes up—and the pressure's kicking sideways into the limestone cracks toward Ain Al-Qadim!"\n\n` +
          `Men are scattering toward the gravel wash. Pendelton is nowhere to be seen—probably still fumbling for his boots in the office tent. You have perhaps three minutes before the brine either ignites or breaks into the tribe's feeder vein.`
        );
      },
      choices: [
        {
          label: '[Engineering 42] Calculate the mud-weight ratio on the fly and lead Saleh’s crew to choke the blowout preventer.',
          check: ['Engineering', 42],
          win: {
            text:
              `You grab Saleh by the sleeve and yell the barytes-to-water ratio straight into his ear, then dive into the mud-pit trench with two roughnecks to haul the heavy manifold lever.\n\n` +
              `Thick drilling mud surges down the standpipe, fighting the sour-gas kick foot by foot. With a shuddering groan, the pressure gauge needle drops back into the green, and the shriek from the casing head dies to a wet hiss. Saleh leans against the derrick leg, coughing, and gives you a slow, soot-blackened nod.`,
            delta: { Engineering: 9, Nerve: 6, Standing: 5 },
            set: ['saved_rig_cleanly']
          },
          lose: {
            text:
              `You shout the mud-weight numbers to Saleh and throw your weight onto the cellar valve wheel, but the gas pressure is far higher than your rough estimate. The mud column blows straight back out of the rotary table in a blinding brown geyser.\n\n` +
              `Saleh drags you clear by your collar before the timber deck splinters, leaving the rig choked in twisted iron and sour brine.`,
            delta: { Engineering: 3, Nerve: -5, Standing: -4 }
          }
        },
        {
          label: '[Nerve 40] Dash through the sour-gas haze to cut the donkey-engine steam line before it sparks.',
          check: ['Nerve', 40],
          win: {
            text:
              `Holding your breath against the rotten-egg stench, you sprint straight under the whipping guy-wires to the donkey-engine shed. Sparks are already dancing off the governor.\n\n` +
              `You wrench the red-hot main steam cock shut with your bare leather-gloved hands, killing the flywheel in three heavy beats. Deprived of ignition, the blowout vents harmlessly into the night sky until Saleh's crew can cap the head at dawn.`,
            delta: { Nerve: 9, Standing: 5 },
            set: ['stopped_fire']
          },
          lose: {
            text:
              `You charge into the yellow haze toward the donkey-engine, but a lungful of sour gas drops you to one knee beside the coal bunker, retching violently.\n\n` +
              `Two riggers haul you back upwind while a loose spark touches off the surface oil in the sump, lighting the wadi in orange flame until the pit burns down to black crust.`,
            delta: { Nerve: -4, Engineering: 2, Standing: -3 }
          }
        },
        {
          label: 'Order an immediate evacuation of the rig floor and let the pit burn itself out.',
          win: {
            text:
              `You blow your brass whistle three times and wave every man off the timber deck. Nobody dies tonight—not Saleh, not the roughnecks, not you.\n\n` +
              `Ten minutes later, a stray spark touches off the sump, sending a tower of oily flame eighty feet into the dark. By morning, Rig Two is a blackened skeleton, and Pendelton looks at the twisted derrick as if you had burned his own house.`,
            delta: { Negotiation: 4, Standing: -5, Engineering: -4 },
            set: ['evacuated_rig']
          }
        },
        {
          label: 'Call in Nasser’s riders with wet wool blankets and sandbags to dike the feeder fracture before brine reaches the well.',
          when: s => Boolean(s.flags.water_truce || s.flags.nasser_trust),
          win: {
            text:
              `Because Nasser's watchers are already camped beside the flume under your water agreement, your signal lantern brings twenty tribesmen galloping up the wash in five minutes.\n\n` +
              `Side by side with Saleh's roughnecks, they pack wet wool blankets and sandbags into the limestone fissure below Rig Two, sealing the brine spill before a single drop can reach Ain Al-Qadim. At dawn, British drillers and Arab herdsmen share bitter tea from the same tin kettle.`,
            delta: { Negotiation: 7, Standing: 7, Engineering: 4 },
            set: ['tribe_saved_well']
          }
        }
      ]
    },
    {
      title: 'Telegram from Whitehall',
      text: s => {
        const morningAfter = s.flags.saved_rig_cleanly || s.flags.stopped_fire || s.flags.tribe_saved_well
          ? `Though the rig survived the night, the blowout has rattled nerves from the wadi floor to London.`
          : `With the sump still smoking in the morning light, Camp Four smells of scorched hemp and ruined capital.`;

        return (
          `${morningAfter}\n\n` +
          `At noon, the railhead dispatch-rider arrives on a lathered Norton motorcycle, handing Pendelton a yellow **coded telegram** from the Syndicate's Whitehall directors. Ten minutes later, Pendelton summons you into the office tent and bolts the canvas flap behind you.\n\n` +
          `On his camp desk sit three things: the decoded cable, a fresh leather-bound **final concession ledger**, and his Webley service revolver—laid down "for air," though its barrel points toward your inkwell. Pendelton's face is grey beneath his sunburn.\n\n` +
          `"London says the Treasury is watching this concession," he says flatly. "If we report a fractured aquifer and a sour-gas kick, the directors pull our credit tomorrow and Bellini's consortium steps in by Friday. I am filing the Rig Two incident as minor surface seepage—and attributing the boundary dispute to Italian tampering. All I need is your engineer's counter-signature on the clean ledger."\n\n` +
          `Outside, you can hear Saleh's men hammering new planks onto the flume, and the faint, steady creak of the camel-pulley down at Ain Al-Qadim. Sign, and your career with the Syndicate is made—at the cost of a lie carved into the desert's water.`
        );
      },
      choices: [
        {
          label: '[Nerve 44] Refuse to falsify the blowout report and threaten to cable the Mandate Commissioner directly.',
          check: ['Nerve', 44],
          win: {
            text:
              `You look from the Webley to Pendelton's eyes without blinking, then lay your brass fountain pen deliberately across the blank signature line. "Touch that telegraph key with a forged log, Arthur, and I'll ride the Norton to the railhead myself and put the real core-sheets on the High Commissioner's desk."\n\n` +
              `For five long seconds neither of you breathes. Then Pendelton's shoulders slump an inch, and he sweeps the revolver back into his drawer. "Damn your stubborn hide," he mutters—but the forged ledger stays unsigned.`,
            delta: { Nerve: 8, Standing: 6 },
            set: ['defied_pendelton']
          },
          lose: {
            text:
              `You push the ledger back across the desk and threaten to cable the Mandate Commissioner, but your voice cracks on the last word—and Pendelton sees the tremor in your wrist.\n\n` +
              `He stands slowly, locks the telegram inside his coat, and tells you in an icy whisper that an engineer who cannot hold his nerve in camp will find no reference letters waiting in London. You leave the tent still honest, but stripped of every ally in the office.`,
            delta: { Nerve: -4, Standing: -6, Negotiation: 2 }
          }
        },
        {
          label: 'Negotiate a face-saving settlement: London gets the deep oil, the tribe keeps the cased water-head, and Bellini is bought out.',
          win: {
            text:
              `You pull up a camp stool and spread a clean sheet of foolscap beside the telegram. "You don't need a cover-up, Arthur—you need a clean title. Give the Sheikh ironclad water rights and a double-cased relief well, and offer Bellini a ten-percent pipeline royalty to withdraw his map."\n\n` +
              `Pendelton stares at the numbers for a full minute, his pencil tapping against his teeth. It cuts London's margin, yet it saves the concession from a public inquiry. Slowly, he nods for you to draft the terms.`,
            delta: { Negotiation: 8, Engineering: 4 },
            set: ['drafted_partition']
          }
        },
        {
          label: 'Sign Pendelton’s clean ledger and bury the brine-fracture readings in the appendix.',
          win: {
            text:
              `You unscrew your fountain pen, dip the nib, and sign your name neatly beneath Pendelton's on the clean ledger. The true fracture depths go into a numbered technical appendix marked "Provisional—Unverified."\n\n` +
              `Pendelton exhales as if a weight has lifted from his chest, pouring two fingers of warm whisky into enamel mugs. "To the Syndicate," he says. The spirit tastes like copper and dust.`,
            delta: { Standing: 6, Nerve: 3, Negotiation: -6 },
            set: ['signed_coverup']
          }
        },
        {
          label: 'Use Bellini’s own backer’s name to force Pendelton and Bellini into a three-way syndicate split.',
          when: s => Boolean(s.flags.bellini_leverage || s.flags.took_retainer),
          win: {
            text:
              `You lean across the desk and name Bellini's Lombard Street underwriter—and the exact date his Haifa rigs are due. Pendelton goes white, realizing London has been playing both ends of the wadi.\n\n` +
              `Within an hour, you have both Pendelton and Bellini at the same table, carving Wadi Al-Hamra into a quiet three-way consortium where your survey notes are the price of peace.`,
            delta: { Negotiation: 9, Nerve: 5, Standing: -2 },
            set: ['three_way_split']
          }
        }
      ]
    },
    {
      title: 'The Boundary Stone',
      text: s => {
        const waterLook = s.flags.tribe_saved_well || s.flags.nasser_trust || s.flags.saved_rig_cleanly
          ? `The water drawn in the morning bucket still runs sweet and clear, reflecting the pale blue sky above the date palms.`
          : `A faint oily sheen—barely thicker than a fingernail—catches the sunrise on the surface of the camel trough, and Nasser dips his fingers in silence.`;

        return (
          `${waterLook}\n\n` +
          `Dawn breaks cool and sharp over **Ain Al-Qadim**. Beside the ancient stone coping, **Sheikh Rashid**, **Nasser**, **Pendelton**, **Foreman Saleh**, and **Bellini**'s Damascus envoy stand in a wide half-circle around the weathered basalt boundary stone. The Ford lorry is already idling up on the rim, loaded with your transit case and core-boxes.\n\n` +
          `Every cable has been sent, every bluff has been called, and the desert heat is already beginning to shimmer off the limestone benches. One final signature—or one final refusal—will decide how Wadi Al-Hamra remembers the red dust of this summer.`
        );
      },
      choices: [
        {
          label: '[Negotiation 48] Bind all three parties to a permanent Water-and-Royalty Charter carved in Arabic and English.',
          check: ['Negotiation', 48],
          win: {
            text:
              `You lay the bilingual charter across the flat top of the boundary stone. Under its clauses, the tribe's right to sweet water outranks every barrel of crude, with an independent engineer empowered to shut the valves if the gauge ever drops.\n\n` +
              `Sheikh Rashid presses his signet ring into the wax first, followed by Pendelton and Bellini's envoy. For the first time in seven days, the wadi feels quiet enough to breathe.`,
            delta: { Negotiation: 8, Standing: 8 },
            set: ['charter_sealed']
          },
          lose: {
            text:
              `You spread the bilingual charter across the boundary stone, but the moment Pendelton reads the valve-shutdown clause aloud, Bellini's envoy laughs and folds his ink-case.\n\n` +
              `Sheikh Rashid watches the two Europeans bicker over royalties while the sun climbs higher, then turns his back on the stone and walks toward the palms without signing a word.`,
            delta: { Negotiation: -3, Standing: -5, Nerve: -2 }
          }
        },
        {
          label: '[Engineering 48] Commission the double-cased relief well that seals the aquifer permanently from the oil bore.',
          check: ['Engineering', 48],
          win: {
            text:
              `You hand Saleh the final blueprint and walk him out to the limestone bench to drive the bronze datum-pin yourself. The double-cased relief bore will isolate Ain Al-Qadim's sweet water behind six inches of Portland cement before the rotary bit ever touches oil-shale again.\n\n` +
              `Nasser watches the pin sink true into the rock, then offers you a small leather waterskin for the road. "Build it as straight as you drew it," he says.`,
            delta: { Engineering: 8, Standing: 7 },
            set: ['relief_well_built']
          },
          lose: {
            text:
              `You try to lay out the relief-well datum on the limestone bench, but without Pendelton's signed pipe-order or Saleh's full crew, the steel casing simply isn't on the ground.\n\n` +
              `Your bronze pin rings hollow in dry chalk, and Nasser turns away before the dust settles.`,
            delta: { Engineering: -3, Standing: -5, Nerve: -2 }
          }
        },
        {
          label: 'Take the company’s bonus, hand the keys to Pendelton’s replacement, and ride the morning lorry back to the railhead.',
          win: {
            text:
              `You pocket the sealed bank draft Pendelton slides across the fender, hand your camp keys to the newly arrived junior surveyor, and climb into the cab beside the driver.\n\n` +
              `As the lorry grinds up the limestone rim, you look back once at the palms and the derrick shrinking into the heat haze. Whatever happens to Ain Al-Qadim now, it will happen on someone else's ledger.`,
            delta: { Nerve: 5, Standing: -4, Negotiation: -3 },
            set: ['walked_away']
          }
        },
        {
          label: 'Transfer your survey plates to Sheikh Rashid’s council as an independent engineering guarantor.',
          when: s => Boolean(s.flags.defied_pendelton || s.flags.tribe_saved_well),
          win: {
            text:
              `Instead of packing your original glass survey plates into the Syndicate lorry, you hand the cedar box directly to Sheikh Rashid's scribe—giving the tribe the exact depths, fault-lines, and casing proofs no London lawyer can ever alter.\n\n` +
              `Pendelton stares in fury from the running board, knowing you have just armed the wadi with its own truth. Sheikh Rashid places one hand over his heart as the lorry pulls away.`,
            delta: { Standing: 9, Negotiation: 6, Nerve: 4 },
            set: ['independent_guarantor']
          }
        }
      ]
    }
  ],
  endings: [
    {
      title: 'The Oasis Charter',
      when: s =>
        Boolean(s.flags.charter_sealed || s.flags.relief_well_built || s.flags.independent_guarantor) &&
        s.stats.Standing >= 42 &&
        (s.stats.Negotiation >= 42 || s.stats.Engineering >= 42),
      text: s =>
        `Six months later, a freight train clatters south from the Mandate capital carrying steel casing, cement sacks, and a brass-bound copy of the **Wadi Al-Hamra Water Charter**.\n\n` +
        `Down at **Ain Al-Qadim**, the camel-pulley still creaks at dawn, and the water in the stone trough runs cold and sweet—protected by the double-cased seal you fought to put in the ground. Foreman Saleh's derrick pumps steady crude from the deep shale half a mile to the west, while Sheikh Rashid's council holds the gauge-keys and the survey plates that keep the company honest.\n\n` +
        `In London, the directors grumble over the cost of your Portland cement, and Pendelton is quietly transferred to a desk in Cairo. Yet when your name is mentioned in the Mandate engineering clubs—with **Standing ${s.stats.Standing}**, **Engineering ${s.stats.Engineering}**, and **Negotiation ${s.stats.Negotiation}**—even your rivals admit that you built something in the red dust that neither greed nor drought could break.`
    },
    {
      title: 'The Syndicate’s Iron Well',
      when: s =>
        Boolean(s.flags.signed_coverup || s.flags.backed_concession || s.flags.three_way_split) &&
        (s.stats.Nerve >= 38 || s.stats.Standing >= 38),
      text: s =>
        `The Anglo-Levant Petroleum Syndicate's first pipeline reaches the railhead before the winter rains, and the London papers print a brisk paragraph praising British enterprise on the desert frontier.\n\n` +
        `Your bonus clears the bank in Whitehall, and Pendelton's recommendation opens doors from Basra to Haifa. Yet when you think back to **Wadi Al-Hamra**, you remember the faint rainbow sheen on the camel trough at dawn, and Nasser's herdsmen packing their tents for higher pastures as the steam-pumps roared day and night.\n\n` +
        `Whether by backroom split, legal steel, or quiet ink in the appendix, you proved you had the **Nerve (${s.stats.Nerve})** and **Standing (${s.stats.Standing})** to survive the frontier's hardest bargains—even if the price was paid in bitter water.`
    },
    {
      title: 'Red Dust and Bitter Water',
      when: () => true,
      text: s =>
        `By the time the autumn winds sweep down from the escarpment, Camp Four has broken up in a tangle of lawyers' cables, unpaid riggers, and brackish mud.\n\n` +
        `Without a binding charter or a sealed relief bore, the sour-gas fractures slowly bleed salt into **Ain Al-Qadim**, forcing Sheikh Rashid's people to abandon the dry-season well while the Syndicate and Bellini's consortium bleed each other white in the Mandate courts. Your transit sits packed in its cedar box in a boarding-house near the railhead, waiting for the next frontier contract.\n\n` +
        `You leave the wadi wiser than you arrived—**Negotiation ${s.stats.Negotiation}**, **Engineering ${s.stats.Engineering}**, **Nerve ${s.stats.Nerve}**, **Standing ${s.stats.Standing}**—knowing now that in the desert, a surveyor's hardest line is never drawn on paper.`
    }
  ]
};

export default dust;
