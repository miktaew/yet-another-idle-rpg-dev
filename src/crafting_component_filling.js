"use strict";
import { Armor, ArmorComponent, item_templates, ShieldComponent, WeaponComponent } from "./items.js";
import { capitalize_first_letter } from "./display.js";
import { recipes, weapon_handle_names } from "./crafting_recipes.js";

/*
    GENERATES CRAFTING COMPONENTS BASED ON PROVIDED PROPERTIES AND PARAMETERS
    EACH MATERIAL CAN SPECIFY WHICH COMPONENT TYPES TO CREATE, USE THAT TO SKIP ONES YOU WANT TO FILL YOURSELF
    DOES NOT (YET?) SUPPORT CUSTOM DESCRIPTIONS FOR EACH TYPE

    CRAFTING RECIPES ARE AUTOFILLED, AS LONG AS CRAFTING CATEGORY IS PROVIDED

    PROVIDED DATA IS ONLY LOOSELY TIED TO MATERIALS DEFINED IN items.js, ALLOWING SLIGHTLY INCREASED DEGREE OF FREEDOM,
    e.g. YOU CAN SPLIT SOME MATERIAL INTO MULTIPLE SEPARATE ENTRIES USED FOR DIFFERENT COMPONENTS, WITH DIFFERENT PROPERTIES

    CAPES ARE SKIPPED, AS THEY ARE EXPECTED TO BE MUCH MORE VARIED IN STATS

    ==============================================================

    THIS IS ONLY A TOOL TO MAKE ADDING NEW MATERIALS TAKE LESS WORK,
    IF NEEDED, ANYTHING CAN BE SKIPPED IN FAVOUR OF ADDING IT MANUALLY IN items.js

    ==============================================================

    STATS:
        tier - affects multiple stats and value
        weight - affects weapon dmg, attack speed (negatively), and shield block
        strength - affects weapon dmg and shield block
        handling - affects dexterity on clothing
        warmth - affects cold resistance

    "name": {
        material_id: String, actual existing item that's used for crafting
        recipe_category: String,
        material_cost_multiplier: Number, if the intended crafting cost does not match the value in material_count_per_type
        tier: Number,
        weight: Number,
        strength: Number,
        warmth: Number,
        handling: Number,
        types: Array,
        additional_stats: {
            stat_name: {
                stat bonus type (multiplier/flat): Number,
            }
        }
    },
*/

class MaterialEntry {
    constructor({
        material_id,
        recipe_category,
        tier,
        weight,
        strength,
        handling,
        warmth,
        name,
        group,
        types,
        value,
        material_cost_multiplier = 1,
    }) {
        this.material_id =  material_id;
        this.recipe_category = recipe_category;
        this.tier = tier;
        this.weight = weight;
        this.strength = strength;
        this.handling = handling;
        this.warmth = warmth;
        this.name = name;
        this.group = group;
        this.types = types;
        this.value = value;
        this.material_cost_multiplier = material_cost_multiplier;
    }
}


const base_value = 35; // * tier * mat_count

const component_types = {
    SHORT_BLADE: "short blade",
    LONG_BLADE: "long blade",
    AXE_HEAD: "axe head",
    HAMMER_HEAD: "hammer head",

    SHORT_HANDLE: "short handle",
    MEDIUM_HANDLE: "medium handle",
    LONG_HANDLE: "long handle",
    
    SHIELD_HANDLE: "shield handle",
    SHIELD_BASE: "shield base",

    HELMET_INTERIOR: "helmet interior",
    CHESTPLATE_INTERIOR: "chestplate interior",
    LEG_ARMOR_INTERIOR: "leg armor interior",
    SHOE_INTERIOR: "shoes interior",
    GLOVE_INTERIOR: "glove interior",

    HELMET_EXTERIOR: "helmet exterior",
    CHESTPLATE_EXTERIOR: "chestplate exterior",
    LEG_ARMOR_EXTERIOR: "leg armor exterior",
    SHOE_EXTERIOR: "shoes exterior",
    GLOVE_EXTERIOR: "glove exterior",
};

const ALL_WEAPON_HEADS = [component_types.SHORT_BLADE, component_types.LONG_BLADE, component_types.AXE_HEAD, component_types.HAMMER_HEAD];
const ALL_WEAPON_HANDLES = [component_types.SHORT_HANDLE, component_types.MEDIUM_HANDLE, component_types.LONG_HANDLE];
const ALL_SHIELD_COMPS = [component_types.SHIELD_HANDLE, component_types.SHIELD_BASE];

const ALL_INTERIORS = [component_types.HELMET_INTERIOR, component_types.CHESTPLATE_INTERIOR, component_types.LEG_ARMOR_INTERIOR, component_types.SHOE_INTERIOR, component_types.GLOVE_INTERIOR];
const ALL_EXTERIORS = [component_types.HELMET_EXTERIOR, component_types.CHESTPLATE_EXTERIOR, component_types.LEG_ARMOR_EXTERIOR, component_types.SHOE_EXTERIOR, component_types.GLOVE_EXTERIOR];


const component_groups = {
    "wood": { tier: 1, weight: 60, strength: 60, types: [...ALL_WEAPON_HANDLES, ...ALL_SHIELD_COMPS], },
    "cloth": [],
    "leather": [],
    "metal": [],
    "bone": [],

    "hard leather": [],
    "mail": [],
    "plate": []
}

/**
 * 100 is a default value for most cases
 * 50 is the minimum weight for weapon handles, going lower will result in heavier components of same material being faster (i.e. long faster than short)
 * 60 is the minimum strength for shield bases
 * 
 * 
 */
const material_properties = {
    "rough wood": new MaterialEntry({
        material_id: "Processed rough wood",
        recipe_category: "woodworking",
        tier: 1,
        weight: 60,
        strength: 60,
        name: "simple wooden",
        group: "wood",
        types: [
            ...ALL_WEAPON_HANDLES,
            ...ALL_SHIELD_COMPS
        ],
    }),
    "cheap iron": new MaterialEntry({
        material_id: "Low quality iron ingot",
        recipe_category: "forging",
        tier: 1,
        weight: 100,
        strength: 100,
        group: "metal",
        types: [
            ...ALL_WEAPON_HEADS,
            ...ALL_WEAPON_HANDLES,
            component_types.SHIELD_BASE,
        ],
        value: 35,
    }),
    "cheap leather": new MaterialEntry({
        material_id: "Piece of wolf rat leather",
        recipe_category: "crafting",
        tier: 1,
        weight: 60,
        strength: 70,
        handling: 50,
        warmth: 110,
        group: "leather",
        types: [
            component_types.HELMET_INTERIOR, component_types.CHESTPLATE_INTERIOR, component_types.LEG_ARMOR_INTERIOR, component_types.SHOE_INTERIOR
            //no glove, material implied to be too crappy for them
        ]
    }),
    "wood": new MaterialEntry({
        material_id: "Processed wood",
        recipe_category: "woodworking",
        tier: 2,
        weight: 60,
        strength: 60,
        group: "wood",
        types: [
            ...ALL_WEAPON_HANDLES,
            ...ALL_SHIELD_COMPS,
        ],
        name: "wooden",
    }),
    "iron": new MaterialEntry({
        material_id: "Iron ingot",
        recipe_category: "forging",
        tier: 2,
        weight: 100,
        strength: 100,
        group: "metal",
        types: [
            ...ALL_WEAPON_HEADS,
            ...ALL_WEAPON_HANDLES,
            component_types.SHIELD_BASE,
        ],
        value: 80,
    }),
    "iron chainmail": new MaterialEntry({
        material_id: "Iron chainmail",
        recipe_category: "forging",
        tier: 2,
        weight: 100,
        strength: 100,
        warmth: 80,
        group: "mail",
        types: [
            ...ALL_EXTERIORS,
        ],
        base_value: 120,
    }),
    "wolf leather": {
        material_id: "Piece of wolf leather",
        recipe_category: "crafting",
        tier: 2,
        weight: 60,
        strength: 60,
        warmth: 100,
        group: "hard leather",
        types: [
            ...ALL_EXTERIORS,
        ],
    },
    "leather": new MaterialEntry({ //this is wolf leather too, but different stats for interiors
        material_id: "Piece of wolf leather",
        recipe_category: "crafting",
        tier: 2,
        weight: 60,
        strength: 70,
        warmth: 110,
        handling: 20,
        group: "leather",
        types: [
            ...ALL_INTERIORS,
        ],
    }),
    "wool": new MaterialEntry({
        material_id: "Wool cloth",
        recipe_category: "crafting",
        tier: 2,
        weight: 40,
        strength: 50,
        warmth: 140,
        handling: 80,
        group: "cloth",
        types: [
            ...ALL_INTERIORS,
        ],
    }),
    "ash wood": new MaterialEntry({
        material_id: "Processed ash wood",
        recipe_category: "woodworking",
        tier: 3,
        weight: 60,
        strength: 60,
        group: "wood",
        types: [
            ...ALL_WEAPON_HANDLES,
            ...ALL_SHIELD_COMPS,
        ]
    }),
    "weak bone": new MaterialEntry({
        material_id: "Processed weak monster bone",
        recipe_category: "crafting",
        tier: 3,
        weight: 80,
        strength: 80,
        group: "bone",
        types: [
            ...ALL_WEAPON_HANDLES,
        ]
    }),
    "steel": new MaterialEntry({
        material_id: "Steel ingot",
        recipe_category: "forging",
        tier: 3,
        weight: 100,
        strength: 100,
        group: "metal",
        types: [
            ...ALL_WEAPON_HEADS,
            ...ALL_WEAPON_HANDLES,
            component_types.SHIELD_BASE,
        ],
        value: 120,
    }),
    "steel chainmail": new MaterialEntry({
        material_id: "Steel chainmail",
        recipe_category: "forging",
        tier: 3,
        weight: 100,
        strength: 100,
        warmth: 80,
        group: "mail",
        types: [
            ...ALL_EXTERIORS,
        ],
        value: 240,
    }),
    "steel plate": new MaterialEntry({
        material_id: "Steel plate",
        recipe_category: "forging",
        tier: 3,
        weight: 160,
        strength: 160,
        warmth: 80,
        group: "plate",
        types: [
            ...ALL_EXTERIORS,
        ],
        value: 360,
    }),
    "boar leather": new MaterialEntry({
        material_id: "Piece of boar leather",
        recipe_category: "crafting",
        tier: 3,
        weight: 60,
        strength: 60,
        warmth: 100,
        group: "hard leather",
        types: [
            ...ALL_EXTERIORS,
        ]
    }),
    "goat leather": new MaterialEntry({
        material_id: "Piece of goat leather",
        recipe_category: "crafting",
        tier: 3,
        weight: 60,
        strength: 100,
        warmth: 110,
        handling: 20,
        group: "leather",
        types: [
            ...ALL_INTERIORS,
        ]
    }),
    "hickory": new MaterialEntry({
        material_id: "Processed hickory wood",
        recipe_category: "woodworking",
        tier: 4,
        weight: 60,
        strength: 60,
        group: "wood",
        types: [
            ...ALL_WEAPON_HANDLES,
            ...ALL_SHIELD_COMPS
        ]
    }),
    "turtleshell": new MaterialEntry({
        material_id: "Turtle shellplate",
        recipe_category: "forging",
        material_cost_multiplier: 2,
        tier: 4,
        weight: 80,
        strength: 80,
        group: "bone",
        types: [
            ...ALL_WEAPON_HANDLES,
        ],
        additional_stats: {
            attack_points: {
                multiplier: 1.1,
            }
        }
    }),
    "turtle shellplate": new MaterialEntry({
        material_id: "Turtle shellplate",
        recipe_category: "forging",
        material_cost_multiplier: 2,
        tier: 4,
        weight: 80,
        strength: 80,
        types: [
            ...ALL_SHIELD_COMPS,
            ...ALL_EXTERIORS,
        ],
        name: "turtleshell"
    }),
    "gryphonfeather": new MaterialEntry({
        material_id: "Gryphonfeather mail",
        recipe_category: "forging",
        tier: 4,
        weight: 80,
        strength: 100,
        warmth: 100,
        group: "mail",
        types: [
            ...ALL_EXTERIORS,
        ],
        value: 360,
    }),
    "frumious": new MaterialEntry({
        material_id: "Frumious claw",
        material_cost_multiplier: 0.5,
        recipe_category: "forging",
        tier: 4,
        weight: 80,
        strength: 80,
        group: "bone",
        types: [
            component_types.SHORT_BLADE,
        ],
        additional_stats: {
            armor_penetration: {
                flat: 100,
            }
        }
    }),
    "beak": new MaterialEntry({
        material_id: "Monster beak",
        material_cost_multiplier: 0.25,
        recipe_category: "forging",
        tier: 4,
        weight: 80,
        strength: 80,
        group: "bone",
        types: [
            component_types.HAMMER_HEAD,
        ],
        additional_stats: {
            armor_penetration: {
                flat: 100,
            }
        }
    }),
    "white iron": new MaterialEntry({
        material_id: "White iron ingot",
        recipe_category: "forging",
        tier: 4,
        weight: 130,
        strength: 100,
        group: "metal",
        types: [
            ...ALL_WEAPON_HEADS,
            ...ALL_WEAPON_HANDLES,
            component_types.SHIELD_BASE,
        ],
        value: 640,
    }),
    "white iron chainmail": new MaterialEntry({
        material_id: "White iron chainmail",
        recipe_category: "forging",
        tier: 4,
        weight: 130,
        strength: 100,
        warmth: 80,
        group: "mail",
        types: [
            ...ALL_EXTERIORS,
        ],
        value: 960,
    }),
    "white iron plate": new MaterialEntry({
        material_id: "White iron plate",
        recipe_category: "forging",
        tier: 4,
        weight: 200,
        strength: 200,
        warmth: 80,
        group: "plate",
        types: [
            ...ALL_EXTERIORS,
        ],
        value: 1280,
    }),
    "black iron": new MaterialEntry({
        material_id: "Black iron ingot",
        recipe_category: "forging",
        tier: 4,
        weight: 80,
        strength: 110,
        group: "metal",
        types: [
            ...ALL_WEAPON_HEADS,
            ...ALL_WEAPON_HANDLES,
            component_types.SHIELD_BASE,
        ],
        value: 640,
    }),
    "black iron chainmail": new MaterialEntry({
        material_id: "Black iron chainmail",
        recipe_category: "forging",
        tier: 4,
        weight: 80,
        strength: 110,
        warmth: 80,
        group: "mail",
        types: [
            ...ALL_EXTERIORS,
        ],
        value: 960,
    }),
    "black iron plate": new MaterialEntry({
        material_id: "Black iron plate",
        recipe_category: "forging",
        tier: 4,
        weight: 140,
        strength: 180,
        warmth: 80,
        group: "plate",
        types: [
            ...ALL_EXTERIORS,
        ],
        value: 1280,
    }),
    "bear leather": new MaterialEntry({
        material_id: "Piece of bear leather",
        recipe_category: "crafting",
        tier: 4,
        weight: 60,
        strength: 60,
        warmth: 100,
        group: "leather",
        types: [
            ...ALL_EXTERIORS,
        ]
    }),
    "linen": new MaterialEntry({
        material_id: "Linen cloth",
        recipe_category: "crafting",
        tier: 4,
        weight: 50,
        strength: 50,
        warmth: 110,
        handling: 80,
        group: "cloth",
        types: [
            ...ALL_INTERIORS,
        ],
    }),
    "silk": new MaterialEntry({
        material_id: "Silk cloth",
        recipe_category: "crafting",
        tier: 5,
        weight: 40,
        strength: 40,
        warmth: 110,
        handling: 100,
        group: "cloth",
        types: [
            ...ALL_INTERIORS,
        ],
    }),
    "alchemical wood": new MaterialEntry({
        material_id: "Alchemical Wood",
        recipe_category: "woodworking",
        tier: 5,
        weight: 60,
        strength: 60,
        group: "wood",
        types: [
            ...ALL_WEAPON_HANDLES,
            ...ALL_SHIELD_COMPS,
        ]
    }),
    "white steel": new MaterialEntry({
        material_id: "White steel ingot",
        recipe_category: "forging",
        tier: 5,
        weight: 130,
        strength: 100,
        warmth: 80,
        name: "white",
        group: "metal",
        types: [
            ...ALL_WEAPON_HEADS,
            ...ALL_WEAPON_HANDLES,
            component_types.SHIELD_BASE,
        ],
        value: 1280,
    }),
    "white chainmail": new MaterialEntry({
        material_id: "White steel chainmail",
        recipe_category: "forging",
        tier: 5,
        weight: 100,
        strength: 120,
        warmth: 80,
        group: "mail",
        types: [
            ...ALL_EXTERIORS,
        ],
        value: 1920,
    }),
    "white plate": new MaterialEntry({
        material_id: "White steel plate",
        recipe_category: "forging",
        tier: 5,
        weight: 200,
        strength: 240,
        warmth: 80,
        group: "plate",
        types: [
            ...ALL_EXTERIORS,
        ],
        value: 2560,
    }),
    "black steel": new MaterialEntry({
        material_id: "Black steel ingot",
        recipe_category: "forging",
        tier: 5,
        weight: 80,
        strength: 120,
        warmth: 80,
        name: "black",
        group: "metal",
        types: [
            ...ALL_WEAPON_HEADS,
            ...ALL_WEAPON_HANDLES,
            component_types.SHIELD_BASE,
        ],
        value: 1280,
    }),
    "black chainmail": new MaterialEntry({
        material_id: "Black steel chainmail",
        recipe_category: "forging",
        tier: 5,
        weight: 80,
        strength: 120,
        warmth: 80,
        group: "mail",
        types: [
            ...ALL_EXTERIORS,
        ],
        value: 1920,
    }),
    "black plate": new MaterialEntry({
        material_id: "Black steel plate",
        recipe_category: "forging",
        tier: 5,
        weight: 140,
        strength: 180,
        warmth: 80,
        group: "plate",
        types: [
            ...ALL_EXTERIORS,
        ],
        value: 2560
    }),
    "alligator": new MaterialEntry({
        material_id: "Piece of alligator leather",
        recipe_category: "crafting",
        tier: 5,
        weight: 60,
        strength: 60,
        warmth: 90,
        group: "hard leather",
        types: [
            ...ALL_EXTERIORS,
        ]
    }),
    "snakeskin": new MaterialEntry({
        material_id: "Piece of snakeskin leather",
        recipe_category: "crafting",
        tier: 5,
        weight: 60, //a bit heavier than usual but with separate atk spd bonus
        strength: 100,
        warmth: 90,
        handling: 100,
        group: "leather",
        types: [
            ...ALL_INTERIORS,
        ],
        additional_stats: {
            attack_speed: {
                multiplier: 1.02,
            }
        }
    }),
    "bone": new MaterialEntry({
        material_id: "Processed monster bone",
        recipe_category: "crafting",
        tier: 5,
        weight: 80,
        strength: 80,
        group: "bone",
        types: [
            ...ALL_WEAPON_HANDLES,
        ]
    }),
};


const custom_names = {};
Object.keys(material_properties).forEach(key => custom_names[key]={});

custom_names["linen"][component_types.HELMET_INTERIOR] = "Linen bandanna";
custom_names["silk"][component_types.HELMET_INTERIOR] = "Silk bandanna";
custom_names["linen"][component_types.LEG_ARMOR_INTERIOR] = "Linen leggings";
custom_names["wool"][component_types.CHESTPLATE_INTERIOR] = "Wool shirt";
custom_names["silk"][component_types.CHESTPLATE_INTERIOR] = "Silk shirt";
custom_names["snakeskin"][component_types.LEG_ARMOR_INTERIOR] = "Snakeskin leggings";
custom_names["snakeskin"][component_types.SHOE_INTERIOR] = "Snakeskin boots";
custom_names["frumious"][component_types.SHORT_BLADE] = "Frumious blade";

const rename_chestpiece_to_vest = [
    "iron chainmail", "steel chainmail", "white iron chainmail", "black iron chainmail", "white chainmail", "black chainmail", 
    "steel plate", "white iron plate", "black iron plate", "white plate", "black plate",
];
for(let i = 0; i < rename_chestpiece_to_vest.length; i++) {
    custom_names[rename_chestpiece_to_vest[i]][component_types.CHESTPLATE_EXTERIOR] = capitalize_first_letter(rename_chestpiece_to_vest[i]) + " vest";
}

const armor_names = {};
armor_names[component_types.CHESTPLATE_EXTERIOR] = "armor";
armor_names[component_types.GLOVE_EXTERIOR] = "gloves";
armor_names[component_types.HELMET_EXTERIOR] = "helmet";
armor_names[component_types.SHOE_EXTERIOR] = "shoes";
armor_names[component_types.LEG_ARMOR_EXTERIOR] = "armored pants";

/**
 * weight impact on dmg
 */
const weight_impact_per_type = {
    "short handle": 1,
    "medium handle": 3,
    "long handle": 8,

    "short blade": 0,
    "long blade": 0.5,
    "axe head": 5,
    "hammer head": 12,
};

const weight_impact_on_speed_per_type = {
    "short handle": 1,
    "medium handle": 5,
    "long handle": 12,

    "short blade": 0.5,
    "long blade": 2,
    "axe head": 4,
    "hammer head": 6,
};

/**
 * material str impact on damage
 */
const strength_impact_per_type = {
    "short blade": 8,
    "long blade": 7,
    "axe head": 2,
    "hammer head": 1,
}

const material_count_per_type = {
    "short blade": 2,
    "long blade": 3,
    "axe head": 4,
    "hammer head": 4,

    "short handle": 1,
    "medium handle": 2,
    "long handle": 4,
    
    "shield handle": 4,
    "shield base": 6,

    "helmet interior": 3,
    "chestplate interior": 5,
    "leg armor interior": 3,
    "glove interior": 2,
    "shoes interior": 2,

    "helmet exterior": 3,
    "chestplate exterior": 5,
    "leg armor exterior": 3,
    "glove exterior": 2,
    "shoes exterior": 2,
};

/**
 * exactly what it says
 * @param {*} comp_type 
 * @returns proper name used in items, defaulting to comp type if not needed
 */
const type_to_name = (comp_type)=>{
    switch(comp_type) {
        case "chestplate interior": 
            return "vest";
        case "helmet interior":
            return "hat";
        case "leg armor interior":
            return "pants";
        case "glove interior":
            return "gloves";
        case "shoes interior":
            return "shoes";
        case "chestplate exterior": 
            return "chestplate armor";
        case "helmet exterior":
            return "helmet armor";
        case "leg armor exterior":
            return "greaves";
        case "glove exterior":
            return "glove armor";
        case "shoes exterior":
            return "shoe armor";
        default:
            return comp_type;
    }
}

const type_to_recipe_name = (comp_type)=>{
    switch(comp_type) {
        case "chestplate interior": 
            return "shirt";
        case "helmet exterior":
            return "helmet exterior";
        case "chestplate exterior": 
            return "chestplate exterior";
        case "leg armor exterior":
            return "leg armor exterior";
        case "shoes exterior":
            return "shoes exterior";
        case "glove exterior":
            return "glove exterior";
        default:
            return type_to_name(comp_type);
    }
}

const base_attack = 3;


/**
 * quickie for adding stats to component_stats
 * @param {*} target component_stats
 * @param {*} properties e.g. {agility: {multiplier: some_value}}
 */
const add_properties = (target, properties) => {
    Object.keys(properties).forEach(property => {
        if(!target[property]) {
            target[property] = {};
        }

        Object.keys(properties[property]).forEach(subproperty => {
            if(!target[property][subproperty]) {
                target[property][subproperty] = properties[property][subproperty];
            } else {
                if(subproperty === "flat") {
                    target[property][subproperty] = Math.round(100*(properties[property][subproperty] + target[property][subproperty]))/100;
                } else if(subproperty === "multiplier") {
                    target[property][subproperty] = Math.round(100*(properties[property][subproperty] * target[property][subproperty]))/100;
                }
            }
        });
    });
}

const crafting_component_manager = {

    /**
     * Fills components for item_templates, creates recipes if recipes category is provided
     */
    fill_components: () => {
        let redundant_recipes = 0;
        Object.keys(material_properties).forEach(material_key => {
            const material = material_properties[material_key];
            
            for(let i = 0; i < material.types.length; i++) {
                let description;
                let component_stats = structuredClone(material.additional_stats) || {};

                const item_id = custom_names[material_key]?.[material.types[i]] || (capitalize_first_letter(material.name || material_key) + " " + type_to_name(material.types[i]));
                let item;

                let material_count = material_count_per_type[material.types[i]];
                const item_value = (material.value ? Math.round(material.value * material_count) : Math.round(material.tier * base_value * material_count))+10;

                switch(material.types[i]) {
                    case component_types.SHORT_BLADE:
                        description = `A short blade made of ${material_key}, perfect for a dagger or a spear`;
                        break;
                    case component_types.LONG_BLADE:
                        description = `A long blade made of ${material_key}, perfect for a sword`;
                        break;
                    case component_types.AXE_HEAD:
                        description = `An axe head made of ${material_key}`;
                        break;
                    case component_types.HAMMER_HEAD:
                        description = `A hammer head made of ${material_key}`;
                        break;       
                }
                
                if(ALL_WEAPON_HEADS.includes(material.types[i])) {
                    //WEAPON HEADS

                    let attack_value = base_attack * (1 + strength_impact_per_type[material.types[i]]*(material.strength/100)) * material.tier * (1 + weight_impact_per_type[material.types[i]]*(material.weight/100))/8;

                    let attack_speed = Math.round(100*
                        (1 + (material.tier-1)/10)/(1 + (weight_impact_on_speed_per_type[material.types[i]]*material.weight)/1000)
                    )/100;

                    if(material.types[i] === component_types.SHORT_BLADE) {
                        //CRIT BONUS FOR SHORT BLADES
                        let crit_rate = Math.round(100 * 0.05 * (material.tier)**0.6)/100; //scaling with tier **0.6 to reduce it on higher ranks
                        if(component_stats.crit_rate?.flat) {
                            component_stats.crit_rate.flat += crit_rate;
                        } else {
                            if(!component_stats.crit_rate) component_stats.crit_rate = {};
                            component_stats.crit_rate.flat = crit_rate;
                        }
                        let EP_multi = 1 +  0.05 * material.tier;
                        if(component_stats.evasion_points?.multiplier) {
                            component_stats.evasion_points.multiplier *= EP_multi;
                        } else {
                            if(!component_stats.evasion_points) component_stats.evasion_points = {};
                            component_stats.evasion_points.multiplier = EP_multi;
                        }
                    } else if(material.types[i] === component_types.LONG_BLADE) {
                        //AP BONUS FOR LONG BLADES 
                        let AP_multi = 1 +  0.05 * material.tier;
                        if(component_stats.attack_points?.multiplier) {
                            component_stats.attack_points.multiplier *= AP_multi;
                        } else {
                            if(!component_stats.attack_points) component_stats.attack_points = {};
                            component_stats.attack_points.multiplier = AP_multi;
                        }

                        //SMALLER CRIT BONUS FOR SHORT BLADES
                        let crit_rate = Math.round(100 * 0.02 * (material.tier)**0.6)/100;
                        if(component_stats.crit_rate?.flat) {
                            component_stats.crit_rate.flat += crit_rate;
                        } else {
                            if(!component_stats.crit_rate) component_stats.crit_rate = {};
                            component_stats.crit_rate.flat = crit_rate;
                        }
                    }
                    
                
                    item = new WeaponComponent({
                        name: item_id,
                        id: item_id,
                        description,
                        component_type: material.types[i],
                        value: item_value,
                        name_prefix: capitalize_first_letter(material.name || material_key),
                        component_tier: material.tier,
                        attack_value: Math.abs(attack_value)<10?Math.floor(attack_value*10)/10:Math.floor(attack_value),
                                    
                        component_stats: {
                            ...component_stats,
                            attack_speed: {
                                multiplier: attack_speed,
                            },
                        }
                    });

                } else if(ALL_WEAPON_HANDLES.includes(material.types[i])) {
                    //WEAPON HANDLES
                    
                    let attack_multiplier = Math.floor(100*(
                        1 + (1 + material.tier/20) * (1 + weight_impact_per_type[material.types[i]]*(material.weight - 40))/1000
                    ))/100;

                    let attack_speed = Math.floor(100*(
                        (1 + material.tier/20)/(1 + (weight_impact_on_speed_per_type[material.types[i]]*(material.weight - 50))/1000)
                    ))/100;

                    if(component_stats.attack_speed?.multiplier) {
                        component_stats.attack_speed.multiplier *= attack_speed;
                    } else {
                        if(!component_stats.attack_speed) component_stats.attack_speed = {};
                        component_stats.attack_speed.multiplier = attack_speed;
                    }

                    if(component_stats.attack_power?.multiplier) {
                        component_stats.attack_power.multiplier *= attack_multiplier;
                    } else {
                        if(!component_stats.attack_power) component_stats.attack_power = {};
                        component_stats.attack_power.multiplier = attack_multiplier;
                    }
                    
                    item = new WeaponComponent({ 
                        name: item_id,
                        description,
                        component_type: material.types[i],
                        value: item_value,
                        name_prefix: capitalize_first_letter(material.name || material_key),
                        component_tier: material.tier,
                        component_stats,
                    });
                } else if(material.types[i] === component_types.SHIELD_HANDLE) {
                    item = new ShieldComponent({ 
                        name: item_id,
                        description,
                        component_type: material.types[i],
                        value: item_value,
                        name_prefix: capitalize_first_letter(material.name || material_key),
                        component_tier: material.tier,
                        component_stats: {
                             block_strength: {
                                multiplier: 1+Math.floor((material.tier-1)*2)/10,
                            }
                        }
                    });
                } else if(material.types[i] === component_types.SHIELD_BASE) {
                    item = new ShieldComponent({ 
                        name: item_id,
                        description,
                        component_type: material.types[i],
                        value: item_value,
                        //name_prefix: capitalize_first_letter(material.name || material_key),
                        component_tier: material.tier,
                        shield_name: capitalize_first_letter(material.name || material_key) + " shield",

                        shield_strength: Math.floor(
                            (1+(material.strength)/50)**2 * (1+(material.tier-1)/4)**2 * (1+(material.tier-2)/10)**2 * (1+(material.weight-30)/150)**2
                            //way too complicated
                        ),
                        component_stats: {
                            attack_speed: {
                                multiplier: Math.min(1,Math.floor(100*(1-((material.weight-50)/200)))/100)
                            },
                            attack_power: Math.min(1,Math.floor(100*(1-((material.weight-50)/250)))/100)
                        },
                    });
                } else if(ALL_INTERIORS.includes(material.types[i])) {

                        let agility_multiplier = 1;
                        let dexterity_multiplier = 1;
                        let attack_speed_multiplier = 1;
                        let cold_tolerance_bonus = 0;

                        if(material.types[i] ===  component_types.SHOE_INTERIOR) {
                            agility_multiplier = 1 + material.tier * 0.05;
                            attack_speed_multiplier = Math.round(100*(1.1 + (material.tier-1)*4/100))/100;
                        } else {
                            if(material.types[i] ===  component_types.GLOVE_INTERIOR) {
                                dexterity_multiplier = 1 + Math.round(material.tier * 0.05 * material.handling)/100;
                            } else {
                                agility_multiplier = Math.round(100*(1 - (material_count*(material.weight-50))/2500))/100;
                            }
                            attack_speed_multiplier = Math.round(100*Math.max(1,(1+(material.tier-1)/100) * (1+(50-material.weight)/500)))/100;
                        }

                        cold_tolerance_bonus = (material.warmth-100)/20;

                        if(agility_multiplier !== 1) {
                            add_properties(component_stats, {agility: {multiplier: agility_multiplier}});
                        }
                        if(dexterity_multiplier !== 1) {
                            add_properties(component_stats, {dexterity: {multiplier: dexterity_multiplier}});
                        }
                        if(attack_speed_multiplier !== 1) {
                            add_properties(component_stats, {attack_speed: {multiplier: attack_speed_multiplier}});
                        }
                        if(cold_tolerance_bonus !== 0) {
                            add_properties(component_stats, {cold_tolerance: {flat: cold_tolerance_bonus}});
                        }

                        item = new Armor({
                            name: item_id,
                            description,
                            component_type: material.types[i],
                            value: item_value,
                            name_prefix: capitalize_first_letter(material.name || material_key),
                            component_tier: material.tier,
                            base_defense: Math.floor(material.tier * material_count * (material.strength-50)/100),
                            component_stats,
                        });
                } else if(ALL_EXTERIORS.includes(material.types[i])) {

                        let agility_multiplier = 1;
                        let attack_speed_multiplier = 1;
                        let cold_tolerance_bonus = 0;
                        let stamina_efficiency_multiplier = 1;
                        let block_multiplier = 1;

                        agility_multiplier = Math.min(1,Math.round(100*(
                                1 - (material_count*(material.weight-50))/2500
                            ))/100);

                        attack_speed_multiplier = Math.min(1,Math.round(100*(
                            1 - (material_count*(material.weight-50))/5000
                        ))/100);

                        stamina_efficiency_multiplier = Math.min(1,Math.round(100*(
                            1 - (material_count*(material.weight-50))/2500
                        ))/100);

                        block_multiplier = Math.min(1,Math.round(100*(
                            1 + (material_count*(material.weight-130))/4000
                        ))/100);


                        cold_tolerance_bonus = ((material.warmth || 100) - 100)/20;

                        if(agility_multiplier !== 1) {
                            add_properties(component_stats, {agility: {multiplier: agility_multiplier}});
                        }

                        if(attack_speed_multiplier !== 1) {
                            add_properties(component_stats, {attack_speed: {multiplier: attack_speed_multiplier}});
                        }

                        if(cold_tolerance_bonus !== 0) {
                            add_properties(component_stats, {cold_tolerance: {flat: cold_tolerance_bonus}});
                        }

                        if(stamina_efficiency_multiplier !== 1) {
                            add_properties(component_stats, {stamina_efficiency: {multiplier: stamina_efficiency_multiplier}});
                        }

                        if(block_multiplier !== 0) {
                            add_properties(component_stats, {block_strength: {multiplier: block_multiplier}});
                        }

                        item = new ArmorComponent({
                            name: item_id,
                            description,
                            full_armor_name: capitalize_first_letter(material.name || material_key) + " " + armor_names[material.types[i]],
                            component_type: material.types[i],
                            value: item_value,
                            name_prefix: capitalize_first_letter(material.name || material_key),
                            component_tier: material.tier,
                            defense_value: Math.floor(material.tier * material_count * material.strength/100),
                            component_stats,
                        });
                }

                if(!item_templates[item_id]) {
                    item_templates[item_id] = item;
                } else {
                    console.error(`Item templates already include something with an id of "${item_id}",`
                        + ` please either remove it or remove "${material.types[i]}" from component types for material "${material_key}"`);
                }


                if(material.recipe_category) {
                    let recipe_id = material.types[i];
                    
                    if(ALL_WEAPON_HANDLES.includes(material.types[i])) {
                        recipe_id = weapon_handle_names[recipe_id];
                    } else if(type_to_recipe_name(recipe_id)) {
                        recipe_id = type_to_recipe_name(recipe_id);
                    }
                    
                    recipe_id = capitalize_first_letter(recipe_id);

                    const recipe_category = material.recipe_category;

                    const subcategory = ALL_INTERIORS.includes(material.types[i]) ? "equipment" : "components";

                    const data = {material_id: material.material_id, count: material_count * material.material_cost_multiplier, result_id: item_id};
                    if(recipes[recipe_category][subcategory][recipe_id].materials.filter(
                        row => row.material_id === material.material_id
                    ).length > 0) {
                        redundant_recipes++;
                        console.error(`Tried to generate recipe ${recipe_category} - ${subcategory} - ${recipe_id} for "${material.material_id}", but it already exists!`);
                    }
                    
                    recipes[recipe_category][subcategory][recipe_id].materials.push(data);
                }                
            }
        });
        if(redundant_recipes) {
            console.warn("Redundant recipes: " + redundant_recipes);
        }
    }
};



export { crafting_component_manager, material_properties };