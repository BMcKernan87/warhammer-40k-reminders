// Generated from the 11th-edition Wahapedia review 2026-12-01 20:06:33 by scripts/import-necron-weapon-profiles.mjs.
export interface NecronWeaponProfile {name:string; phase:"Ranged"|"Melee"; statline:string; abilities:readonly string[]}
export const necronWeaponProfiles:Readonly<Record<string,readonly NecronWeaponProfile[]>>={
  "Annihilation Barge":[
    {"name":"Gauss cannon","phase":"Ranged","statline":"24″, A 3, BS 3+, S 5, AP -2, D 2","abilities":["Lethal Hits"]},
    {"name":"Tesla cannon","phase":"Ranged","statline":"24″, A 4, BS 3+, S 6, AP 0, D 1","abilities":["Sustained Hits 2"]},
    {"name":"Twin tesla destructor","phase":"Ranged","statline":"36″, A 6, BS 3+, S 8, AP 0, D 2","abilities":["Sustained Hits 2","Twin-Linked"]}
  ],
  "Canoptek Doomstalker":[
    {"name":"Doomsday blaster","phase":"Ranged","statline":"48″, A D6+1, BS 4+, S 14, AP -3, D 3","abilities":["Blast","Heavy"]},
    {"name":"Twin gauss flayer","phase":"Ranged","statline":"24″, A 1, BS 4+, S 4, AP 0, D 1","abilities":["Lethal Hits","Rapid Fire 1","Twin-Linked"]}
  ],
  "Canoptek Macrocytes":[
    {"name":"Gauss scalpel","phase":"Ranged","statline":"18″, A 1, BS 4+, S 4, AP -1, D 1","abilities":["Lethal Hits"]},
    {"name":"Tesla caster","phase":"Ranged","statline":"18″, A 1, BS 4+, S 5, AP 0, D 1","abilities":["Assault","Sustained Hits 1"]}
  ],
  "Canoptek Scarab Swarms":[
    {"name":"Feeder mandibles","phase":"Melee","statline":"A 6, WS 5+, S 2, AP 0, D 1","abilities":["Lethal Hits"]}
  ],
  "Canoptek Spyders":[
    {"name":"Particle beamer","phase":"Ranged","statline":"18″, A D6, BS 3+, S 6, AP 0, D 1","abilities":["Blast","Devastating Wounds"]}
  ],
  "Canoptek Tomb Crawlers":[
    {"name":"Twin gauss reaper","phase":"Ranged","statline":"12″, A 2, BS 4+, S 4, AP -1, D 1","abilities":["Lethal Hits","Twin-Linked"]}
  ],
  "Canoptek Wraiths":[
    {"name":"Particle caster","phase":"Ranged","statline":"12″, A 3, BS 4+, S 5, AP 0, D 1","abilities":["Devastating Wounds","Pistol"]}
  ],
  "Catacomb Command Barge":[
    {"name":"Gauss cannon","phase":"Ranged","statline":"24″, A 3, BS 3+, S 5, AP -2, D 2","abilities":["Lethal Hits"]},
    {"name":"Tesla cannon","phase":"Ranged","statline":"24″, A 4, BS 3+, S 6, AP 0, D 1","abilities":["Sustained Hits 2"]},
    {"name":"Overlord’s blade","phase":"Melee","statline":"A 4, WS 2+, S 8, AP -3, D 2","abilities":["Devastating Wounds"]}
  ],
  "Chronomancer":[
    {"name":"Aeonstave","phase":"Ranged","statline":"18″, A D6, BS 4+, S 5, AP -1, D 1","abilities":["Blast"]}
  ],
  "C’tan Shard of the Deceiver":[
    {"name":"Cosmic insanity","phase":"Ranged","statline":"18″, A 6, BS 2+, S 6, AP -2, D 2","abilities":["Anti-Character 4+","Devastating Wounds","Precision"]}
  ],
  "C’tan Shard of the Nightbringer":[
    {"name":"Scythe of the Nightbringer – strike","phase":"Melee","statline":"A 6, WS 2+, S 14, AP -4, D D6+2","abilities":["Devastating Wounds"]}
  ],
  "C’tan Shard of the Void Dragon":[
    {"name":"Spear of the Void Dragon","phase":"Ranged","statline":"12″, A D3, BS 2+, S 8, AP -3, D D6+2","abilities":["Anti-Vehicle 2+"]},
    {"name":"Voltaic storm","phase":"Ranged","statline":"18″, A D6+3, BS 2+, S 7, AP -1, D 2","abilities":["Blast","Sustained Hits 2"]},
    {"name":"Spear of the Void Dragon – strike","phase":"Melee","statline":"A 5, WS 2+, S 12, AP -4, D D6+2","abilities":["Anti-Vehicle 2+"]},
    {"name":"Canoptek tail blades","phase":"Melee","statline":"A 6, WS 2+, S 6, AP -1, D 1","abilities":["Extra Attacks"]}
  ],
  "Deathmarks":[
    {"name":"Synaptic disintegrator","phase":"Ranged","statline":"36″, A 1, BS 3+, S 5, AP -2, D 2","abilities":["Heavy","Precision"]}
  ],
  "Doom Scythe":[
    {"name":"Heavy death ray","phase":"Ranged","statline":"36″, A 3, BS 3+, S 16, AP -4, D D6+1","abilities":["Sustained Hits D3"]},
    {"name":"Twin tesla destructor","phase":"Ranged","statline":"36″, A 6, BS 3+, S 8, AP 0, D 2","abilities":["Sustained Hits 2","Twin-Linked"]}
  ],
  "Doomsday Ark":[
    {"name":"Doomsday cannon","phase":"Ranged","statline":"72″, A D6+1, BS 3+, S 18, AP -4, D 4","abilities":["Blast","Heavy"]},
    {"name":"Gauss flayer array","phase":"Ranged","statline":"24″, A 5, BS 3+, S 4, AP 0, D 1","abilities":["Lethal Hits","Rapid Fire 5"]}
  ],
  "Flayed Ones":[
    {"name":"Flayer claws","phase":"Melee","statline":"A 4, WS 3+, S 4, AP -1, D 1","abilities":["Sustained Hits 1","Twin-Linked"]}
  ],
  "Geomancer":[
    {"name":"Tremorglaive – reverberating beam","phase":"Ranged","statline":"18″, A 2, BS 4+, S 8, AP -2, D 2","abilities":["Melta 2"]},
    {"name":"Tremorglaive – shock wave pulse","phase":"Ranged","statline":"18″, A D6+2, BS –, S 4, AP 0, D 1","abilities":["Ignores Cover","Torrent"]}
  ],
  "Ghost Ark":[
    {"name":"Gauss flayer array","phase":"Ranged","statline":"24″, A 5, BS 3+, S 4, AP 0, D 1","abilities":["Lethal Hits","Rapid Fire 5"]}
  ],
  "Hexmark Destroyer":[
    {"name":"Enmitic disintegrator pistols","phase":"Ranged","statline":"18″, A 6, BS 2+, S 6, AP -2, D 1","abilities":["Pistol","Ignores Cover"]}
  ],
  "Illuminor Szeras":[
    {"name":"Impaling legs","phase":"Melee","statline":"A 4, WS 3+, S 6, AP -1, D 1","abilities":["Extra Attacks"]}
  ],
  "Immortals":[
    {"name":"Gauss blaster","phase":"Ranged","statline":"24″, A 2, BS 3+, S 5, AP -1, D 1","abilities":["Lethal Hits"]},
    {"name":"Tesla carbine","phase":"Ranged","statline":"24″, A 2, BS 3+, S 5, AP 0, D 1","abilities":["Assault","Sustained Hits 2"]}
  ],
  "Imotekh the Stormlord":[
    {"name":"Gauntlet of Fire","phase":"Ranged","statline":"12″, A D6, BS –, S 5, AP -1, D 1","abilities":["Ignores Cover","Torrent"]},
    {"name":"Staff of the Destroyer","phase":"Melee","statline":"A 4, WS 2+, S 6, AP -3, D 2","abilities":["Devastating Wounds"]}
  ],
  "Lokhust Destroyers":[
    {"name":"Gauss cannon","phase":"Ranged","statline":"24″, A 3, BS 3+, S 5, AP -2, D 2","abilities":["Lethal Hits"]}
  ],
  "Lokhust Heavy Destroyers":[
    {"name":"Enmitic exterminator","phase":"Ranged","statline":"36″, A 6, BS 3+, S 6, AP -1, D 1","abilities":["Heavy","Rapid Fire 6","Sustained Hits 1"]},
    {"name":"Gauss destructor","phase":"Ranged","statline":"48″, A 1, BS 3+, S 14, AP -4, D 6","abilities":["Heavy","Lethal Hits"]}
  ],
  "Lokhust Lord":[
    {"name":"Lord’s blade","phase":"Melee","statline":"A 4, WS 2+, S 8, AP -3, D 2","abilities":["Devastating Wounds"]}
  ],
  "Lychguard":[
    {"name":"Warscythe","phase":"Melee","statline":"A 2, WS 3+, S 8, AP -3, D 2","abilities":["Devastating Wounds"]}
  ],
  "Monolith":[
    {"name":"Death ray","phase":"Ranged","statline":"24″, A 1, BS 3+, S 12, AP -4, D D6+1","abilities":["Sustained Hits D3"]},
    {"name":"Gauss flux arc","phase":"Ranged","statline":"24″, A 3, BS 3+, S 6, AP -1, D 1","abilities":["Lethal Hits","Rapid Fire 3"]},
    {"name":"Particle whip","phase":"Ranged","statline":"24″, A 3D6, BS 3+, S 8, AP -1, D 2","abilities":["Blast","Devastating Wounds"]}
  ],
  "Necron Warriors":[
    {"name":"Gauss flayer","phase":"Ranged","statline":"24″, A 1, BS 4+, S 4, AP 0, D 1","abilities":["Lethal Hits","Rapid Fire 1"]},
    {"name":"Gauss reaper","phase":"Ranged","statline":"12″, A 2, BS 4+, S 4, AP -1, D 1","abilities":["Lethal Hits"]}
  ],
  "Nekrosor Ammentar":[
    {"name":"Enmitic disintegrators","phase":"Ranged","statline":"18″, A 4, BS 2+, S 6, AP -2, D 1","abilities":["Ignores Cover","Pistol","Sustained Hits 2"]},
    {"name":"Blade tail and whip coils","phase":"Melee","statline":"A 6, WS 2+, S 6, AP -1, D 1","abilities":["Extra Attacks"]}
  ],
  "Night Scythe":[
    {"name":"Twin tesla destructor","phase":"Ranged","statline":"36″, A 6, BS 3+, S 8, AP 0, D 2","abilities":["Sustained Hits 2","Twin-Linked"]}
  ],
  "Obelisk":[
    {"name":"Tesla sphere","phase":"Ranged","statline":"24″, A 6, BS 3+, S 7, AP 0, D 1","abilities":["Anti-Fly 4+","Sustained Hits 2"]}
  ],
  "Orikan the Diviner":[
    {"name":"Staff of Tomorrow","phase":"Melee","statline":"A 2, WS 3+, S 4, AP -3, D D3","abilities":["Devastating Wounds"]}
  ],
  "Overlord":[
    {"name":"Tachyon arrow","phase":"Ranged","statline":"72″, A 1, BS 2+, S 16, AP -5, D D6+2","abilities":["One Shot"]},
    {"name":"Overlord’s blade","phase":"Melee","statline":"A 4, WS 2+, S 8, AP -3, D 2","abilities":["Devastating Wounds"]},
    {"name":"Voidscythe","phase":"Melee","statline":"A 3, WS 3+, S 12, AP -3, D 3","abilities":["Devastating Wounds"]}
  ],
  "Overlord with translocation shroud":[
    {"name":"Overlord's blade","phase":"Melee","statline":"A 4, WS 2+, S 8, AP -3, D 2","abilities":["Devastating Wounds"]}
  ],
  "Royal Warden":[
    {"name":"Relic gauss blaster","phase":"Ranged","statline":"24″, A 2, BS 3+, S 5, AP -1, D 2","abilities":["Lethal Hits","Rapid Fire 2"]}
  ],
  "Seraptek Heavy Construct":[
    {"name":"Singularity generator","phase":"Ranged","statline":"36″, A 2D6, BS 3+, S 10, AP -3, D 4","abilities":["Blast","Devastating Wounds"]},
    {"name":"Synaptic obliterator","phase":"Ranged","statline":"48″, A 8, BS 3+, S 5, AP -1, D 2","abilities":["Sustained Hits 2"]}
  ],
  "Skorpekh Lord":[
    {"name":"Enmitic annihilator","phase":"Ranged","statline":"18″, A 2, BS 2+, S 6, AP -1, D 1","abilities":["Rapid Fire 2"]}
  ],
  "Tesseract Vault":[
    {"name":"Tesla spheres","phase":"Ranged","statline":"24″, A 6, BS 3+, S 7, AP 0, D 1","abilities":["Sustained Hits 2"]},
    {"name":"Antimatter Meteor","phase":"Ranged","statline":"24″, A D6+3, BS 3+, S 10, AP -3, D 3","abilities":["Blast","Devastating Wounds","Indirect Fire","C'tan Power"]},
    {"name":"Cosmic Fire","phase":"Ranged","statline":"18″, A 3D6, BS –, S 6, AP -2, D 1","abilities":["Ignores Cover","Devastating Wounds","Torrent","C'tan Power"]},
    {"name":"Time’s Arrow","phase":"Ranged","statline":"24″, A 1, BS 2+, S 3, AP -2, D 6","abilities":["Anti-Character 4+","Devastating Wounds","Precision","C'tan Power"]}
  ],
  "The Silent King":[
    {"name":"Sceptre of Eternal Glory","phase":"Ranged","statline":"24″, A 2, BS 2+, S 10, AP -3, D 3","abilities":["Devastating Wounds"]},
    {"name":"Staff of Stars","phase":"Ranged","statline":"24″, A 12, BS 2+, S 6, AP -1, D 1","abilities":["Indirect Fire"]},
    {"name":"Weapons of the Final Triarch","phase":"Melee","statline":"A 12, WS 2+, S 8, AP -3, D 2","abilities":["Lethal Hits"]}
  ],
  "Tomb Blades":[
    {"name":"Particle beamer","phase":"Ranged","statline":"18″, A D6, BS 3+, S 5, AP 0, D 1","abilities":["Blast","Devastating Wounds"]},
    {"name":"Twin gauss blaster","phase":"Ranged","statline":"24″, A 2, BS 3+, S 5, AP -1, D 1","abilities":["Lethal Hits","Twin-Linked"]},
    {"name":"Twin tesla carbine","phase":"Ranged","statline":"24″, A 2, BS 3+, S 5, AP 0, D 1","abilities":["Assault","Sustained Hits 2","Twin-Linked"]}
  ],
  "Transcendent C’tan":[
    {"name":"Seismic assault","phase":"Ranged","statline":"12″, A 6, BS 2+, S 8, AP -2, D 2","abilities":["Assault","Sustained Hits 1"]},
    {"name":"Crackling tendrils","phase":"Melee","statline":"A 8, WS 2+, S 10, AP -3, D D6","abilities":["Sustained Hits 1"]}
  ],
  "Trazyn the Infinite":[
    {"name":"Empathic Obliterator","phase":"Melee","statline":"A 4, WS 2+, S 7, AP 0, D D3","abilities":["Sustained Hits D3"]}
  ],
  "Triarch Praetorians":[
    {"name":"Particle caster","phase":"Ranged","statline":"12″, A 3, BS 3+, S 5, AP 0, D 1","abilities":["Devastating Wounds","Pistol"]}
  ],
  "Triarch Stalker":[
    {"name":"Heat ray – dispersed","phase":"Ranged","statline":"12″, A 2D6, BS –, S 5, AP -1, D 1","abilities":["Ignores Cover","Torrent"]},
    {"name":"Heat ray – focused","phase":"Ranged","statline":"18″, A 2, BS 3+, S 9, AP -4, D D6","abilities":["Melta 4"]},
    {"name":"Particle shredder","phase":"Ranged","statline":"18″, A D6+6, BS 2+, S 7, AP 0, D 1","abilities":["Blast","Devastating Wounds"]},
    {"name":"Heavy gauss cannon array","phase":"Ranged","statline":"24″, A 6, BS 3+, S 8, AP -2, D 2","abilities":["Lethal Hits"]}
  ],
};
