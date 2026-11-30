namespace SpriteKind {
    export const HomePort = SpriteKind.create()
    export const Cargo = SpriteKind.create()
    export const FortMarker = SpriteKind.create()
    export const ColonyMarker = SpriteKind.create()
    export const ColonyNPC = SpriteKind.create()
    export const Sailor = SpriteKind.create()
    export const DockMarker = SpriteKind.create()
    export const ColonyDecoration = SpriteKind.create()
}
sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function (player2, pirate) {
    if (!(pirateHitLock) && !(sailorMode)) {
        pirateHitLock = true
        info.changeLifeBy(-1)
        player2.setFlag(SpriteFlag.GhostThroughSprites, true)
        tiles.placeOnTile(player2, tiles.getTileLocation(PLAYER_START_COL, PLAYER_START_ROW))
        myEnemy.setPosition(PIRATE_COL * 16 + 8, PIRATE_ROW * 16 + 8)
        pirateAlerted = false
        pirateHuntPending = false
        pirateGraceTicks = 0
        if (hasCargo) {
            hasCargo = false
            spawnCargoAtColony()
            game.splash("Cargo lost!", "It has been dropped at the colony.")
        }
        pause(900)
        player2.setFlag(SpriteFlag.GhostThroughSprites, false)
        pirateHitLock = false
    }
})
function createFortImage (variant: number) {
    fort = image.create(20, 20)
    for (let x17 = 3; x17 <= 16; x17++) fort.setPixel(x17, 17, 15)
for (let y11 = 7; y11 <= 16; y11++) for (let x18 = 4; x18 <= 15; x18++) fort.setPixel(x18, y11, 13)
for (let x19 = 4; x19 <= 15; x19 += 4) for (let y12 = 4; y12 <= 7; y12++) fort.setPixel(x19, y12, 13)
for (let x20 = 4; x20 <= 15; x20++) fort.setPixel(x20, 7, 15)
for (let y13 = 5; y13 <= 15; y13++) { fort.setPixel(3, y13, 15); fort.setPixel(16, y13, 15) }
fort.setPixel(5, 10, 8)
    fort.setPixel(14, 10, 8)
    for (let y14 = 12; y14 <= 16; y14++) { fort.setPixel(9, y14, 14); fort.setPixel(10, y14, 14) }
for (let y15 = 1; y15 <= 5; y15++) fort.setPixel(10, y15, 15)
fort.setPixel(11, 1, 2)
    fort.setPixel(12, 2, 2)
    if (variant == 2) {
        fort.setPixel(8, 9, 5)
        fort.setPixel(11, 9, 5)
    }
    return fort
}
function createShipImage (pirate: boolean) {
    ship = image.create(24, 24)
    const sailColor = pirate ? 15 : 1
const trimColor = pirate ? 1 : 13
const hullColor = pirate ? 4 : 14
for (let y = 2; y <= 17; y++) ship.setPixel(12, y, 15)
for (let x = 10; x <= 14; x++) ship.setPixel(x, 5, 14)
for (let y2 = 5; y2 <= 15; y2++) {
        const left = 12 - (y2 - 5)
        for (let x2 = left; x2 <= 11; x2++) ship.setPixel(x2, y2, sailColor)
    }
for (let y3 = 8; y3 <= 15; y3++) {
        const right = 13 + (y3 - 8)
        for (let x3 = 13; x3 <= right; x3++) ship.setPixel(x3, y3, sailColor)
    }
for (let y4 = 6; y4 <= 14; y4 += 3) {
        ship.setPixel(11 - Math.floor((y4 - 5) * 0.7), y4, trimColor)
        ship.setPixel(13 + Math.floor((y4 - 8) * 0.8), y4, trimColor)
    }
for (let x4 = 4; x4 <= 19; x4++) ship.setPixel(x4, 17, 15)
for (let y5 = 18; y5 <= 20; y5++) {
        const inset = y5 - 18
        for (let x5 = 4 + inset; x5 <= 19 - inset; x5++) ship.setPixel(x5, y5, hullColor)
    }
for (let x6 = 7; x6 <= 16; x6++) ship.setPixel(x6, 21, 15)
for (let x7 = 6; x7 <= 17; x7++) ship.setPixel(x7, 18, trimColor)
if (pirate) {
        for (let x8 = 9; x8 <= 11; x8++) ship.setPixel(x8, 8, 1)
for (let x9 = 8; x9 <= 11; x9++) ship.setPixel(x9, 9, 1)
for (let x10 = 8; x10 <= 11; x10++) ship.setPixel(x10, 10, 1)
for (let x11 = 9; x11 <= 10; x11++) ship.setPixel(x11, 11, 1)
ship.setPixel(9, 9, 15)
        ship.setPixel(11, 9, 15)
        ship.setPixel(10, 10, 15)
        ship.setPixel(7, 12, 1)
        ship.setPixel(8, 13, 1)
        ship.setPixel(9, 14, 1)
        ship.setPixel(10, 15, 1)
        ship.setPixel(10, 12, 1)
        ship.setPixel(9, 13, 1)
        ship.setPixel(8, 14, 1)
        ship.setPixel(7, 15, 1)
    }
    ship.setPixel(18, 15, 2)
    ship.setPixel(19, 14, 15)
    return ship
}
function spawnCargoAtColony () {
    if (!(cargoSpawned)) {
        cargo = sprites.create(createCargoImage(), SpriteKind.Cargo)
        cargo.z = 18
        tiles.placeOnTile(cargo, tiles.getTileLocation(CARGO_COL, CARGO_ROW))
        cargoSpawned = true
    }
}
controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
    if (compassReady && !(sailorMode)) {
        compassReady = false
        compassBoostTicks = COMPASS_BOOST_DURATION_MS / 100
        controller.moveSprite(mySprite, COMPASS_BOOST_SPEED, COMPASS_BOOST_SPEED)
    }
})
function createColonyImage () {
    building = image.create(24, 24)
    for (let x21 = 3; x21 <= 21; x21++) building.setPixel(x21, 21, 15)
for (let y16 = 10; y16 <= 20; y16++) for (let x22 = 5; x22 <= 19; x22++) building.setPixel(x22, y16, 13)
for (let y17 = 4; y17 <= 10; y17++) {
        const inset2 = y17 - 4
        for (let x23 = 3 + inset2; x23 <= 21 - inset2; x23++) building.setPixel(x23, y17, 14)
    }
for (let x24 = 5; x24 <= 19; x24++) building.setPixel(x24, 10, 15)
for (let x25 = 7; x25 <= 17; x25 += 5) building.setPixel(x25, 7, 4)
for (let y18 = 11; y18 <= 19; y18++) { building.setPixel(6, y18, 14); building.setPixel(18, y18, 14) }
for (let y19 = 15; y19 <= 20; y19++) { building.setPixel(11, y19, 14); building.setPixel(12, y19, 14) }
building.setPixel(8, 13, 8)
    building.setPixel(9, 13, 8)
    building.setPixel(16, 13, 8)
    building.setPixel(17, 13, 8)
    for (let y20 = 1; y20 <= 6; y20++) building.setPixel(4, y20, 15)
building.setPixel(5, 1, 8)
    building.setPixel(6, 1, 1)
    building.setPixel(5, 2, 1)
    building.setPixel(6, 2, 2)
    return building
}
// Cargo can only be collected on foot after speaking with the colonial trader.
sprites.onOverlap(SpriteKind.Sailor, SpriteKind.Cargo, function (walker, item) {
    if (sailorMode && traderSpoken && !(hasCargo)) {
        hasCargo = true
        cargoSpawned = false
        item.destroy(effects.disintegrate)
        info.changeScoreBy(10)
        game.showLongText("Cargo secured! Return to the wooden dock, press A to board, and sail back to London.", DialogLayout.Bottom)
    }
})
function distanceToTile (sprite: Sprite, col: number, row: number) {
    dx5 = sprite.x - (col * 16 + 8)
    dy5 = sprite.y - (row * 16 + 8)
    return Math.sqrt(dx5 * dx5 + dy5 * dy5)
}
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    if (!(sailorMode)) {
        if (distanceToTile(mySprite, DOCK_COL, DOCK_ROW) <= 40) {
            // Anchor the ship offshore and switch control to the sailor on land.
            sailorMode = true
            compassBoostTicks = 0
            compassReady = true
            setSailorTerrainMode(true)
            mySprite.setVelocity(0, 0)
            controller.moveSprite(mySprite, 0, 0)
            mySprite.setFlag(SpriteFlag.Invisible, true)
            // The pirate quietly moves to nearby open water and waits for the ship.
            myEnemy.setVelocity(0, 0)
            myEnemy.setPosition((DOCK_COL + 7) * 16 + 8, (DOCK_ROW - 4) * 16 + 8)
            pirateAlerted = false
            sailor = sprites.create(createSailorImage(), SpriteKind.Sailor)
            sailor.z = 21
            sailor.setFlag(SpriteFlag.StayInScreen, false)
            tiles.placeOnTile(sailor, tiles.getTileLocation(SAILOR_START_COL, SAILOR_START_ROW))
            controller.moveSprite(sailor, 70, 70)
            scene.cameraFollowSprite(sailor)
            game.showLongText("You have docked at the British Caribbean colony. Walk inland to the trader and press A to speak. The trader will release the cargo for your return voyage.", DialogLayout.Bottom)
        } else {
            game.splash("Find the colony dock", "Sail to the wooden pier and press A.")
        }
    } else {
        if (distanceToTile(sailor, COLONY_NPC_COL, COLONY_NPC_ROW) <= 28) {
            if (!(traderSpoken)) {
                traderSpoken = true
                spawnCargoAtColony()
                game.showLongText("Colonial trader: These colonial raw materials are bound for Britain. This trade supports mercantilism by bringing wealth and resources back to the home country. The crate is just outside the settlement. Collect it, return to your ship, and deliver it to the London home port.", DialogLayout.Bottom)
            } else {
                game.showLongText("Colonial trader: The cargo is ready. Take it back to London and complete the Atlantic trade voyage.", DialogLayout.Bottom)
            }
        } else if (distanceToTile(sailor, DOCK_COL, DOCK_ROW) <= 40) {
            // Board the waiting ship and resume sailing controls.
            setSailorTerrainMode(false)
            sailor.destroy()
            sailorMode = false
            // Never resume sailing from the shoreline tile where the player
            // happened to stop. This is verified open ocean beside the pier.
            tiles.placeOnTile(mySprite, tiles.getTileLocation(60, 72))
            mySprite.setFlag(SpriteFlag.Invisible, false)
            controller.moveSprite(mySprite, NORMAL_SHIP_SPEED, NORMAL_SHIP_SPEED)
            myEnemy.setFlag(SpriteFlag.Invisible, false)
            // Start the ambush timer, but do not let the pirate attack at the dock.
            shipBoardingX = mySprite.x
            shipBoardingY = mySprite.y
            pirateGraceTicks = 0
            pirateAlerted = false
            pirateHuntPending = true
            myEnemy.setVelocity(0, 0)
            scene.cameraFollowSprite(mySprite)
            game.splash("Back aboard!", hasCargo ? "Return to London with the cargo." : "The trader is waiting inland.")
        } else {
            game.splash("Explore the colony", "Find the trader or return to the dock.")
        }
    }
})
// Only the colony region changes collision mode while the sailor is ashore.
// Ships are blocked by all land/coast tiles; the sailor can walk on grass and beach,
// but still cannot walk into the ocean, forests, or mountains.
function setSailorTerrainMode (onFoot: boolean) {
    for (let x73 = 40; x73 <= 70; x73++) {
        for (let y52 = 55; y52 <= 90; y52++) {
            const tileIndex2 = worldTerrain.getPixel(x73, y52)
            const boundary = x73 == 0 || y52 == 0 || x73 == MAP_WIDTH - 1 || y52 == MAP_HEIGHT - 1
            if (onFoot) {
                tiles.setWallAt(tiles.getTileLocation(x73, y52), boundary || tileIndex2 == 1 || tileIndex2 == 4 || tileIndex2 == 5 || tileIndex2 == 6 || tileIndex2 == 7)
            } else {
                tiles.setWallAt(tiles.getTileLocation(x73, y52), boundary || tileIndex2 == 2 || tileIndex2 == 3 || tileIndex2 == 4 || tileIndex2 == 7)
            }
        }
    }
if (onFoot) {
        // Make the trader and settlement building physically solid for the sailor.
        // Keep the surrounding grass walkable so both remain approachable.
        tiles.setWallAt(tiles.getTileLocation(COLONY_NPC_COL, COLONY_NPC_ROW), true)
        tiles.setWallAt(tiles.getTileLocation(COLONY_COL, COLONY_ROW), true)
        // Keep the new settlement props solid too, without blocking the approach.
        tiles.setWallAt(tiles.getTileLocation(49, 67), true)
        tiles.setWallAt(tiles.getTileLocation(51, 66), true)
        tiles.setWallAt(tiles.getTileLocation(55, 69), true)
        tiles.setWallAt(tiles.getTileLocation(51, 70), true)
    }
}
function pointInPolygon (x: number, y: number, points: any[], start: number, pointCount: number) {
    for (let i = 0, j = pointCount - 1; i < pointCount; j = i++) {
        const xi = points[start + i * 2]
        const yi = points[start + i * 2 + 1]
        const xj = points[start + j * 2]
        const yj = points[start + j * 2 + 1]
        if (((yi > y) != (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) {
            inside = !inside
        }
    }
return inside
}
function placeColonyDecoration (kind: number, col: number, row: number) {
    prop2 = sprites.create(createColonyDecoration(kind), SpriteKind.ColonyDecoration)
    prop2.z = 16
    tiles.placeOnTile(prop2, tiles.getTileLocation(col, row))
}
function createSailorImage () {
    return createNoobImage(false)
}
function createCargoImage () {
    box = image.create(16, 16)
    for (let y8 = 2; y8 <= 13; y8++) for (let x14 = 2; x14 <= 13; x14++) box.setPixel(x14, y8, 14)
for (let x15 = 2; x15 <= 13; x15++) { box.setPixel(x15, 2, 15); box.setPixel(x15, 13, 15) }
for (let y9 = 2; y9 <= 13; y9++) { box.setPixel(2, y9, 15); box.setPixel(13, y9, 15) }
for (let y10 = 3; y10 <= 12; y10++) { box.setPixel(7, y10, 4); box.setPixel(8, y10, 4) }
for (let x16 = 3; x16 <= 12; x16++) { box.setPixel(x16, 7, 4); box.setPixel(x16, 8, 4) }
box.setPixel(7, 7, 5)
    box.setPixel(8, 7, 5)
    box.setPixel(7, 8, 5)
    box.setPixel(8, 8, 5)
    box.setPixel(4, 4, 5)
    box.setPixel(11, 11, 5)
    return box
}
function createDockImage () {
    pier = image.create(24, 16)
    for (let y35 = 3; y35 <= 12; y35++) {
        for (let x50 = 1; x50 <= 22; x50++) pier.setPixel(x50, y35, 14)
    }
for (let x51 = 1; x51 <= 22; x51 += 4) {
        for (let y36 = 3; y36 <= 12; y36++) pier.setPixel(x51, y36, 4)
    }
for (let x52 = 2; x52 <= 21; x52++) {
        pier.setPixel(x52, 2, 15)
        pier.setPixel(x52, 13, 15)
    }
for (let x53 = 3; x53 <= 20; x53 += 5) {
        pier.setPixel(x53, 14, 4)
        pier.setPixel(x53 + 1, 14, 4)
    }
return pier
}
function createColonyDecoration (kind: number) {
    prop = image.create(16, 16)
    if (kind == 0) {
        for (let y21 = 6; y21 <= 14; y21++) prop.setPixel(8 + Math.floor((y21 - 6) / 4), y21, 4)
for (let x26 = 2; x26 <= 13; x26++) {
            if (x26 <= 7) prop.setPixel(x26, 5 + Math.floor((7 - x26) / 3), 6)
            if (x26 >= 8) prop.setPixel(x26, 4 + Math.floor((x26 - 8) / 3), 6)
        }
prop.setPixel(3, 4, 7)
        prop.setPixel(5, 3, 7)
        prop.setPixel(10, 3, 7)
        prop.setPixel(13, 5, 7)
    } else if (kind == 1) {
        for (let y22 = 7; y22 <= 14; y22++) for (let x27 = 2; x27 <= 13; x27++) prop.setPixel(x27, y22, 13)
for (let y23 = 3; y23 <= 7; y23++) for (let x28 = 1 + (7 - y23); x28 <= 14 - (7 - y23); x28++) prop.setPixel(x28, y23, 4)
for (let x29 = 2; x29 <= 13; x29++) prop.setPixel(x29, 7, 15)
for (let y24 = 10; y24 <= 14; y24++) { prop.setPixel(7, y24, 14); prop.setPixel(8, y24, 14) }
prop.setPixel(4, 9, 8)
        prop.setPixel(11, 9, 8)
    } else if (kind == 2) {
        for (let x30 = 1; x30 <= 14; x30++) prop.setPixel(x30, 6, 15)
for (let x31 = 2; x31 <= 13; x31++) {
            prop.setPixel(x31, 7, x31 % 4 < 2 ? 2 : 13)
            prop.setPixel(x31, 8, x31 % 4 < 2 ? 2 : 13)
        }
for (let y25 = 9; y25 <= 13; y25++) { prop.setPixel(3, y25, 4); prop.setPixel(12, y25, 4) }
for (let x32 = 2; x32 <= 13; x32++) prop.setPixel(x32, 12, 14)
for (let x33 = 2; x33 <= 13; x33++) prop.setPixel(x33, 14, 4)
    } else {
        for (let y26 = 8; y26 <= 14; y26++) for (let x34 = 1; x34 <= 7; x34++) prop.setPixel(x34, y26, 4)
for (let x35 = 1; x35 <= 7; x35++) { prop.setPixel(x35, 8, 15); prop.setPixel(x35, 14, 15) }
for (let y27 = 8; y27 <= 14; y27++) { prop.setPixel(1, y27, 15); prop.setPixel(7, y27, 15) }
for (let y28 = 9; y28 <= 13; y28++) prop.setPixel(4, y28, 14)
for (let y29 = 8; y29 <= 14; y29++) for (let x36 = 10; x36 <= 14; x36++) prop.setPixel(x36, y29, 13)
for (let x37 = 10; x37 <= 14; x37++) { prop.setPixel(x37, 8, 15); prop.setPixel(x37, 14, 15) }
prop.setPixel(11, 7, 15)
        prop.setPixel(13, 7, 15)
    }
    return prop
}
// Keep the overlap trigger, but also check a generous harbor radius. This avoids
// missing delivery when the ship reaches the port area without sprite overlap.
sprites.onOverlap(SpriteKind.Player, SpriteKind.HomePort, function (player2, port) {
    completeLondonDelivery()
})
// Make the losing condition explicit: the third pirate collision ends the voyage.
info.onLifeZero(function () {
    game.splash("VOYAGE LOST", "No lives remain. Your voyage is over.")
    game.over(false)
})
function createNoobImage (trader: boolean) {
    // Classic early Roblox noob proportions: square yellow head/arms,
    // blue torso, green legs. The trader gets a red-brown shirt accent.
    avatar = image.create(24, 24)
    skin = 5
    const shirt = trader ? 13 : 8
pants = 7
    for (let y30 = 2; y30 <= 8; y30++) for (let x38 = 8; x38 <= 15; x38++) avatar.setPixel(x38, y30, skin)
for (let x39 = 10; x39 <= 11; x39++) avatar.setPixel(x39, 5, 15)
for (let x40 = 13; x40 <= 14; x40++) avatar.setPixel(x40, 5, 15)
for (let x41 = 11; x41 <= 13; x41++) avatar.setPixel(x41, 7, 2)
for (let y31 = 9; y31 <= 15; y31++) for (let x42 = 8; x42 <= 15; x42++) avatar.setPixel(x42, y31, shirt)
for (let y32 = 9; y32 <= 15; y32++) {
        for (let x43 = 3; x43 <= 7; x43++) avatar.setPixel(x43, y32, skin)
        for (let x44 = 16; x44 <= 20; x44++) avatar.setPixel(x44, y32, skin)
    }
for (let y33 = 16; y33 <= 21; y33++) {
        for (let x45 = 8; x45 <= 11; x45++) avatar.setPixel(x45, y33, pants)
        for (let x46 = 12; x46 <= 15; x46++) avatar.setPixel(x46, y33, pants)
    }
for (let x47 = 8; x47 <= 11; x47++) avatar.setPixel(x47, 22, 15)
for (let x48 = 12; x48 <= 15; x48++) avatar.setPixel(x48, 22, 15)
for (let x49 = 8; x49 <= 15; x49++) { avatar.setPixel(x49, 1, 15); avatar.setPixel(x49, 8, 15) }
for (let y34 = 2; y34 <= 7; y34++) { avatar.setPixel(7, y34, 15); avatar.setPixel(16, y34, 15) }
return avatar
}
function buildWorldMap () {
    continentPoints = [
    21,
    8,
    18,
    16,
    11,
    27,
    9,
    38,
    12,
    47,
    9,
    59,
    16,
    65,
    25,
    61,
    34,
    68,
    42,
    64,
    51,
    57,
    55,
    54,
    63,
    48,
    67,
    43,
    61,
    37,
    57,
    32,
    51,
    26,
    48,
    21,
    43,
    15,
    40,
    11,
    32,
    7,
    27,
    8,
    51,
    3,
    62,
    1,
    73,
    6,
    77,
    15,
    71,
    24,
    62,
    22,
    56,
    17,
    52,
    10,
    11,
    45,
    59,
    51,
    61,
    55,
    66,
    58,
    72,
    62,
    77,
    65,
    83,
    62,
    87,
    58,
    83,
    55,
    77,
    51,
    72,
    48,
    67,
    17,
    62,
    83,
    71,
    84,
    78,
    91,
    82,
    101,
    81,
    113,
    77,
    127,
    74,
    140,
    69,
    153,
    64,
    166,
    59,
    176,
    55,
    169,
    54,
    155,
    51,
    141,
    49,
    127,
    48,
    113,
    51,
    100,
    56,
    90,
    14,
    96,
    28,
    102,
    23,
    109,
    22,
    115,
    25,
    121,
    22,
    127,
    25,
    132,
    31,
    130,
    37,
    124,
    40,
    119,
    38,
    113,
    42,
    107,
    40,
    101,
    42,
    96,
    37,
    6,
    91,
    31,
    94,
    29,
    96,
    32,
    95,
    36,
    92,
    36,
    90,
    33,
    16,
    105,
    45,
    115,
    44,
    125,
    48,
    133,
    55,
    138,
    65,
    136,
    78,
    131,
    91,
    126,
    104,
    121,
    117,
    115,
    126,
    109,
    118,
    106,
    105,
    102,
    92,
    99,
    79,
    98,
    66,
    101,
    55,
    18,
    128,
    20,
    140,
    13,
    154,
    13,
    167,
    16,
    180,
    14,
    192,
    22,
    197,
    31,
    193,
    42,
    186,
    48,
    179,
    45,
    172,
    51,
    164,
    48,
    156,
    55,
    147,
    52,
    140,
    57,
    132,
    50,
    126,
    41,
    124,
    31,
    7,
    139,
    54,
    147,
    57,
    153,
    65,
    154,
    75,
    149,
    83,
    145,
    76,
    142,
    67,
    7,
    154,
    66,
    164,
    67,
    172,
    73,
    175,
    81,
    169,
    84,
    162,
    80,
    157,
    75,
    5,
    185,
    48,
    190,
    47,
    193,
    53,
    190,
    58,
    186,
    55,
    9,
    158,
    121,
    170,
    117,
    182,
    122,
    190,
    132,
    187,
    144,
    178,
    151,
    166,
    151,
    157,
    143,
    154,
    132,
    5,
    128,
    115,
    131,
    121,
    130,
    133,
    127,
    137,
    125,
    127,
    5,
    85,
    23,
    89,
    21,
    92,
    24,
    90,
    27,
    86,
    27
    ]
    mapImage = image.create(MAP_WIDTH, MAP_HEIGHT)
    mapImage.fill(1)
    while (offset < continentPoints.length) {
        pointCount = continentPoints[offset]
        offset += 1
        minX = MAP_WIDTH - 1
        minY = MAP_HEIGHT - 1
        for (let k = 0; k <= pointCount - 1; k++) {
            px = continentPoints[offset + k * 2]
            py = continentPoints[offset + k * 2 + 1]
            minX = Math.min(minX, px)
            maxX = Math.max(maxX, px)
            minY = Math.min(minY, py)
            maxY = Math.max(maxY, py)
        }
        for (let x54 = minX; x54 <= maxX; x54++) {
            for (let y37 = minY; y37 <= maxY; y37++) {
                if (pointInPolygon(x54, y37, continentPoints, offset, pointCount)) {
                    mapImage.setPixel(x54, y37, 2)
                }
            }
        }
offset += pointCount * 2
    }
    coastMask = image.create(MAP_WIDTH, MAP_HEIGHT)
    coastMask.fill(0)
    for (let x55 = 1; x55 < MAP_WIDTH - 1; x55++) {
        for (let y38 = 1; y38 < MAP_HEIGHT - 1; y38++) {
            if (mapImage.getPixel(x55, y38) == 2) {
                if (
                    mapImage.getPixel(x55 - 1, y38) == 1 ||
                    mapImage.getPixel(x55 + 1, y38) == 1 ||
                    mapImage.getPixel(x55, y38 - 1) == 1 ||
                    mapImage.getPixel(x55, y38 + 1) == 1
                ) {
                    coastMask.setPixel(x55, y38, 1)
                }
            }
        }
    }
for (let x56 = 1; x56 < MAP_WIDTH - 1; x56++) {
        for (let y39 = 1; y39 < MAP_HEIGHT - 1; y39++) {
            if (coastMask.getPixel(x56, y39) == 1) {
                mapImage.setPixel(x56, y39, 3)
            }
        }
    }
// Intentional forest belts and mountain ridges replace mathematical speckles.
    forestCenters = [
    [
    28,
    28,
    11,
    8
    ],
    [
    49,
    43,
    10,
    7
    ],
    [
    68,
    29,
    9,
    7
    ],
    [
    82,
    77,
    10,
    8
    ],
    [
    102,
    91,
    8,
    12
    ],
    [
    132,
    112,
    12,
    7
    ],
    [
    158,
    44,
    11,
    8
    ],
    [
    177,
    163,
    9,
    8
    ],
    [
    42,
    155,
    8,
    11
    ]
    ]
    mountainCenters = [
    [
    35,
    48,
    6,
    4
    ],
    [
    74,
    83,
    7,
    4
    ],
    [
    119,
    105,
    6,
    5
    ],
    [
    151,
    129,
    8,
    4
    ],
    [
    185,
    174,
    5,
    4
    ]
    ]
    for (let x57 = 2; x57 < MAP_WIDTH - 2; x57++) {
        for (let y40 = 2; y40 < MAP_HEIGHT - 2; y40++) {
            if (mapImage.getPixel(x57, y40) == 2) {
                for (let l = 0; l < forestCenters.length; l++) {
                    const f = forestCenters[l]
                    const dx = (x57 - f[0]) / f[2], dy = (y40 - f[1]) / f[3]
                    if (dx * dx + dy * dy < 1) mapImage.setPixel(x57, y40, 4)
                }
                for (let m = 0; m < mountainCenters.length; m++) {
                    const n = mountainCenters[m]
                    const dx2 = (x57 - n[0]) / n[2], dy2 = (y40 - n[1]) / n[3]
                    if (dx2 * dx2 + dy2 * dy2 < 1 && (x57 + y40) % 3 != 0) mapImage.setPixel(x57, y40, 7)
                }
            }
        }
    }
for (let x58 = 1; x58 < MAP_WIDTH - 1; x58++) {
        for (let y41 = 1; y41 < MAP_HEIGHT - 1; y41++) {
            if (mapImage.getPixel(x58, y41) == 1) {
                let nearLand = false
                for (let dx3 = -1; dx3 <= 1; dx3++) for (let dy3 = -1; dy3 <= 1; dy3++) {
                    if (mapImage.getPixel(x58 + dx3, y41 + dy3) == 3) nearLand = true
                }
                if (nearLand) mapImage.setPixel(x58, y41, 5)
            }
        }
    }
for (let x59 = 93; x59 <= 103; x59++) {
        for (let y42 = 31; y42 <= 45; y42++) {
            const dx4 = (x59 - 98) / 5
            const dy4 = (y42 - 38) / 7
            if (dx4 * dx4 + dy4 * dy4 <= 1) mapImage.setPixel(x59, y42, 1)
        }
    }
// One clear arrow marks the southwest sailing direction toward the Caribbean.
    if (mapImage.getPixel(75, 56) == 1 || mapImage.getPixel(75, 56) == 5) {
        mapImage.setPixel(75, 56, 6)
    }
    transparentTile = image.create(16, 16)
    transparentTile.fill(0)
    // Deep ocean: layered blue with repeating wave highlights.
    waterTile = image.create(16, 16)
    waterTile.fill(8)
    for (let y43 = 1; y43 < 16; y43 += 4) {
        const start = (y43 % 8 == 1) ? 2 : 7
        for (let x60 = start; x60 < start + 5; x60++) {
            waterTile.setPixel(x60, y43, 9)
            if (x60 < 15) waterTile.setPixel(x60 + 1, y43, 9)
        }
        waterTile.setPixel(start + 1, y43 + 1, 6)
    }
waterTile.setPixel(14, 12, 9)
    waterTile.setPixel(15, 12, 9)
    // Grassland: grouped highlights rather than isolated random pixels.
    landTile = image.create(16, 16)
    landTile.fill(7)
    for (let x61 = 2; x61 <= 5; x61++) landTile.setPixel(x61, 3, 6)
landTile.setPixel(3, 4, 6)
    landTile.setPixel(10, 10, 6)
    landTile.setPixel(11, 10, 6)
    landTile.setPixel(10, 11, 6)
    landTile.setPixel(6, 14, 5)
    // Sandy shoreline with a broken surf line and wet-sand accents.
    coastTile = image.create(16, 16)
    coastTile.fill(5)
    for (let x62 = 0; x62 <= 15; x62++) {
        if (x62 % 4 != 1) {
            coastTile.setPixel(x62, 2 + x62 % 3, 13)
        }
        if (x62 % 5 == 0) {
            coastTile.setPixel(x62, 5 + x62 % 4, 6)
        }
    }
    for (let x63 = 2; x63 < 14; x63 += 4) coastTile.setPixel(x63, 12, 4)
// Forest: clustered canopy shapes with trunks and shadow pixels.
    forestTile = image.create(16, 16)
    forestTile.fill(7)
    for (let y44 = 2; y44 <= 7; y44++) for (let x64 = 2; x64 <= 7; x64++) {
        if (Math.abs(x64 - 4) + Math.abs(y44 - 4) <= 4) forestTile.setPixel(x64, y44, 6)
    }
for (let y45 = 8; y45 <= 13; y45++) for (let x65 = 9; x65 <= 14; x65++) {
        if (Math.abs(x65 - 11) + Math.abs(y45 - 10) <= 4) forestTile.setPixel(x65, y45, 6)
    }
forestTile.setPixel(4, 5, 7)
    forestTile.setPixel(11, 11, 7)
    forestTile.setPixel(5, 7, 14)
    forestTile.setPixel(12, 13, 14)
    // Turquoise shallows near beaches.
    shallowTile = image.create(16, 16)
    shallowTile.fill(6)
    for (let y46 = 2; y46 < 15; y46 += 5) for (let x66 = 1 + (y46 % 3); x66 < 14; x66 += 6) {
        shallowTile.setPixel(x66, y46, 9); shallowTile.setPixel(x66 + 1, y46, 9)
    }
shallowTile.setPixel(3, 12, 8)
    shallowTile.setPixel(4, 12, 8)
    // One clean southwest-pointing arrow; no overlapping decorative strokes.
    routeTile = image.create(16, 16)
    routeTile.fill(8)
    routeTile.setPixel(12, 2, 9)
    routeTile.setPixel(13, 2, 9)
    routeTile.setPixel(2, 14, 9)
    routeTile.setPixel(3, 14, 9)
    // Dark outline for the diagonal shaft.
    for (let o = 0; o <= 7; o++) {
        x67 = 12 - o
        y47 = 2 + o
        routeTile.setPixel(x67 + 1, y47, 4)
        routeTile.setPixel(x67, y47 - 1, 4)
        routeTile.setPixel(x67 - 1, y47 - 1, 4)
        routeTile.setPixel(x67 - 2, y47, 4)
        routeTile.setPixel(x67 - 1, y47 + 1, 4)
    }
    // Gold center of the shaft.
    for (let p = 0; p <= 7; p++) {
        x68 = 12 - p
        y48 = 2 + p
        routeTile.setPixel(x68, y48, 5)
        routeTile.setPixel(x68 - 1, y48, 5)
    }
    // Broad, readable arrowhead pointing toward the lower-left.
    for (let q = 0; q <= 6; q++) {
        routeTile.setPixel(2, 5 + q, 4)
        routeTile.setPixel(3 + q, 11, 4)
    }
    for (let r = 0; r <= 6; r++) {
        routeTile.setPixel(3, 5 + r, 5)
        routeTile.setPixel(4 + r, 10, 5)
    }
    // Mountain tile: stepped pale peaks with darker foothills.
    mountainTile = image.create(16, 16)
    mountainTile.fill(7)
    for (let y49 = 3; y49 <= 12; y49++) {
        const half = Math.floor((y49 - 3) * 0.8)
        for (let x69 = 7 - half; x69 <= 7 + half; x69++) {
            if (x69 >= 1 && x69 <= 14) mountainTile.setPixel(x69, y49, y49 < 8 ? 13 : 12)
        }
    }
for (let x70 = 5; x70 <= 9; x70++) mountainTile.setPixel(x70, 7, 1)
mountainTile.setPixel(7, 4, 1)
    mountainTile.setPixel(6, 10, 14)
    mountainTile.setPixel(8, 11, 14)
    worldTerrain = mapImage
    const mapData = control.createBuffer(4 + MAP_WIDTH * MAP_HEIGHT)
mapData.setNumber(NumberFormat.UInt16LE, 0, MAP_WIDTH)
mapData.setNumber(NumberFormat.UInt16LE, 2, MAP_HEIGHT)
for (let y50 = 0; y50 <= MAP_HEIGHT - 1; y50++) {
        for (let x71 = 0; x71 <= MAP_WIDTH - 1; x71++) {
            mapData.setNumber(NumberFormat.UInt8LE, 4 + y50 * MAP_WIDTH + x71, mapImage.getPixel(x71, y50))
        }
    }
    const world = tiles.createTilemap(mapData, mapImage, [transparentTile, waterTile, landTile, coastTile, forestTile, shallowTile, routeTile, mountainTile], TileScale.Sixteen)
tiles.setCurrentTilemap(world)
    for (let x72 = 0; x72 <= MAP_WIDTH - 1; x72++) {
        for (let y51 = 0; y51 <= MAP_HEIGHT - 1; y51++) {
            tileIndex = mapImage.getPixel(x72, y51)
            if (tileIndex == 2 || tileIndex == 3 || tileIndex == 4 || tileIndex == 7 || x72 == 0 || y51 == 0 || x72 == MAP_WIDTH - 1 || y51 == MAP_HEIGHT - 1) {
                tiles.setWallAt(tiles.getTileLocation(x72, y51), true)
            }
        }
    }
}
function createTraderImage () {
    return createNoobImage(true)
}
function createUnionJackPortImage () {
    port = image.create(24, 24)
    for (let y6 = 1; y6 <= 22; y6++) port.setPixel(2, y6, 15)
port.setPixel(1, 1, 5)
    for (let y7 = 0; y7 <= 9; y7++) {
        for (let x12 = 0; x12 <= 19; x12++) {
            port.setPixel(x12 + 4, y7 + 2, 8)
            rising = Math.abs(y7 - x12 * 0.5)
            falling = Math.abs(y7 - (9 - x12 * 0.5))
            if (rising <= 1.35 || falling <= 1.35) {
                port.setPixel(x12 + 4, y7 + 2, 1)
            }
            if (Math.abs(y7 - (x12 * 0.5 + 1.1)) <= 0.55 || Math.abs(y7 - (9 - x12 * 0.5 - 1.1)) <= 0.55) {
                port.setPixel(x12 + 4, y7 + 2, 2)
            }
            if (x12 >= 8 && x12 <= 11 || y7 >= 3 && y7 <= 6) {
                port.setPixel(x12 + 4, y7 + 2, 1)
            }
            if (x12 >= 9 && x12 <= 10 || y7 >= 4 && y7 <= 5) {
                port.setPixel(x12 + 4, y7 + 2, 2)
            }
        }
    }
    for (let x13 = 3; x13 <= 22; x13++) {
        port.setPixel(x13, 18, 15)
        port.setPixel(x13, 19, 13)
        if (x13 % 4 < 2) port.setPixel(x13, 20, 11)
        port.setPixel(x13, 21, 15)
    }
port.setPixel(4, 17, 5)
    port.setPixel(21, 17, 5)
    return port
}
function completeLondonDelivery () {
    if (hasCargo && !(sailorMode)) {
        hasCargo = false
        info.changeScoreBy(50)
        game.splash("VICTORY!", "Cargo delivered. The Atlantic voyage is complete.")
        game.over(true)
    }
}
let chaseLength = 0
let chaseY = 0
let chaseX = 0
let awayY = 0
let awayX = 0
let alertLength = 0
let alertY = 0
let alertX = 0
let sailedY = 0
let sailedX = 0
let falling = 0
let rising = 0
let tileIndex = 0
let y48 = 0
let x68 = 0
let y47 = 0
let x67 = 0
let py = 0
let px = 0
let prop2: Sprite = null
let shipBoardingY = 0
let shipBoardingX = 0
let dy5 = 0
let dx5 = 0
let traderSpoken = false
let compassBoostTicks = 0
let cargoSpawned = false
let pirateGraceTicks = 0
let pirateHuntPending = false
let pirateAlerted = false
let sailorMode = false
let pirateHitLock = false
let mySprite: Sprite = null
let compassReady = false
let COMPASS_BOOST_DURATION_MS = 0
let COMPASS_BOOST_SPEED = 0
let NORMAL_SHIP_SPEED = 0
let PIRATE_ROW = 0
let PIRATE_COL = 0
let COLONY_NPC_ROW = 0
let COLONY_NPC_COL = 0
let COLONY_ROW = 0
let COLONY_COL = 0
let CARGO_ROW = 0
let CARGO_COL = 0
let SAILOR_START_ROW = 0
let SAILOR_START_COL = 0
let DOCK_ROW = 0
let DOCK_COL = 0
let PLAYER_START_ROW = 0
let PLAYER_START_COL = 0
let inside = false
let offset = 0
let maxX = 0
let maxY = 0
let coastX = 0
let coastY = 0
let hasCargo = false
let MAP_WIDTH = 0
let MAP_HEIGHT = 0
let myEnemy: Sprite = null
let fort: Image = null
let ship: Image = null
let building: Image = null
let box: Image = null
let pier: Image = null
let prop: Image = null
let avatar: Image = null
let skin = 0
let pants = 0
let continentPoints: number[] = []
let mapImage: Image = null
let pointCount = 0
let minX = 0
let minY = 0
let coastMask: Image = null
let forestCenters: number[][] = []
let mountainCenters: number[][] = []
let transparentTile: Image = null
let waterTile: Image = null
let landTile: Image = null
let coastTile: Image = null
let forestTile: Image = null
let shallowTile: Image = null
let routeTile: Image = null
let mountainTile: Image = null
let port: Image = null
let centerCol = 0
let centerRow = 0
let nearestDistance = 0
let length = 0
MAP_WIDTH = 200
MAP_HEIGHT = 200
let worldTerrain: Image
PLAYER_START_COL = 95
PLAYER_START_ROW = 35
let HOME_PORT_COL = 93
let HOME_PORT_ROW = 33
DOCK_COL = 58
DOCK_ROW = 72
SAILOR_START_COL = 56
SAILOR_START_ROW = 72
CARGO_COL = 55
CARGO_ROW = 74
let FORT_ONE_COL = 52
let FORT_ONE_ROW = 55
let FORT_TWO_COL = 145
let FORT_TWO_ROW = 72
COLONY_COL = 52
COLONY_ROW = 69
COLONY_NPC_COL = 54
COLONY_NPC_ROW = 71
PIRATE_COL = 76
PIRATE_ROW = 64
NORMAL_SHIP_SPEED = 90
COMPASS_BOOST_SPEED = 145
COMPASS_BOOST_DURATION_MS = 2000
compassReady = true
let homePort: Sprite
let cargo: Sprite
let colony: Sprite
let colonyNPC: Sprite
let dockMarker: Sprite
let sailor: Sprite
game.splash("The Atlantic Trade Route", "Bring Caribbean cargo to London")
buildWorldMap()
mySprite = sprites.create(createShipImage(false), SpriteKind.Player)
mySprite.z = 20
mySprite.setFlag(SpriteFlag.StayInScreen, false)
info.setLife(3)
info.setScore(0)
tiles.placeOnTile(mySprite, tiles.getTileLocation(PLAYER_START_COL, PLAYER_START_ROW))
scene.cameraFollowSprite(mySprite)
controller.moveSprite(mySprite, NORMAL_SHIP_SPEED, NORMAL_SHIP_SPEED)
myEnemy = sprites.create(createShipImage(true), SpriteKind.Enemy)
myEnemy.z = 20
tiles.placeOnTile(myEnemy, tiles.getTileLocation(PIRATE_COL, PIRATE_ROW))
homePort = sprites.create(createUnionJackPortImage(), SpriteKind.HomePort)
homePort.z = 16
tiles.placeOnTile(homePort, tiles.getTileLocation(HOME_PORT_COL, HOME_PORT_ROW))
dockMarker = sprites.create(createDockImage(), SpriteKind.DockMarker)
dockMarker.z = 15
tiles.placeOnTile(dockMarker, tiles.getTileLocation(DOCK_COL, DOCK_ROW))
let fortOne = sprites.create(createFortImage(1), SpriteKind.FortMarker)
fortOne.z = 14
tiles.placeOnTile(fortOne, tiles.getTileLocation(FORT_ONE_COL, FORT_ONE_ROW))
let fortTwo = sprites.create(createFortImage(2), SpriteKind.FortMarker)
fortTwo.z = 14
tiles.placeOnTile(fortTwo, tiles.getTileLocation(FORT_TWO_COL, FORT_TWO_ROW))
colony = sprites.create(createColonyImage(), SpriteKind.ColonyMarker)
colony.z = 15
tiles.placeOnTile(colony, tiles.getTileLocation(COLONY_COL, COLONY_ROW))
colonyNPC = sprites.create(createTraderImage(), SpriteKind.ColonyNPC)
colonyNPC.z = 18
tiles.placeOnTile(colonyNPC, tiles.getTileLocation(COLONY_NPC_COL, COLONY_NPC_ROW))
// A lived-in Caribbean trading post: palms, a storehouse, a market stall, and goods.
// These props occupy nearby grass tiles and leave the dock-to-trader path clear.
placeColonyDecoration(0, 49, 67)
placeColonyDecoration(1, 51, 66)
placeColonyDecoration(2, 55, 69)
placeColonyDecoration(3, 51, 70)
game.showLongText("Captain, sail from London to the British Caribbean colony. Use the arrow keys to steer. At the wooden pier, press A to go ashore. Walk inland, speak to the colonial trader with A, and collect the cargo crate for +10 points. Return to the pier and press A to board your ship. Sail back to London for +50 points and victory. Avoid the pirate ship: each collision costs a life and drops carried cargo. Press B for a temporary compass speed boost. The pirate avoids coastlines.", DialogLayout.Bottom)
// The pirate hunts in open water but turns away from any coastline.
game.onUpdateInterval(100, function () {
    // Docking is based on reaching the London harbor, not pixel-perfect overlap.
    if (hasCargo && !(sailorMode) && distanceToTile(mySprite, HOME_PORT_COL, HOME_PORT_ROW) <= 40) {
        completeLondonDelivery()
        return
    }
    // End the compass boost without pausing the whole game loop.
    if (compassBoostTicks > 0) {
        compassBoostTicks += -1
        if (compassBoostTicks == 0) {
            if (!(sailorMode)) {
                controller.moveSprite(mySprite, NORMAL_SHIP_SPEED, NORMAL_SHIP_SPEED)
            }
            compassReady = true
        }
    }
    if (sailorMode) {
        // The pirate waits offshore while the sailor explores the colony.
        myEnemy.setVelocity(0, 0)
        return
    }
    if (pirateHuntPending) {
        // Give the player time to get underway. The pirate only gives chase
        // after 4 seconds AND once the ship has cleared the dock area.
        pirateGraceTicks += 1
        sailedX = mySprite.x - shipBoardingX
        sailedY = mySprite.y - shipBoardingY
        if (pirateGraceTicks >= 40 && sailedX * sailedX + sailedY * sailedY >= 48 * 48) {
            pirateHuntPending = false
            pirateAlerted = true
        } else {
            myEnemy.setVelocity(0, 0)
            return
        }
    }
    if (pirateAlerted) {
        // After the grace period, the pirate recognizes the ship and commits to the chase.
        alertX = mySprite.x - myEnemy.x
        alertY = mySprite.y - myEnemy.y
        alertLength = Math.sqrt(alertX * alertX + alertY * alertY)
        if (alertLength > 1) {
            myEnemy.setVelocity(alertX / alertLength * 58, alertY / alertLength * 58)
        } else {
            myEnemy.setVelocity(0, 0)
        }
        return
    }
    centerCol = Math.floor(myEnemy.x / 16)
    centerRow = Math.floor(myEnemy.y / 16)
    nearestDistance = 999999
    for (let dx6 = -6; dx6 <= 6; dx6++) {
        for (let dy6 = -6; dy6 <= 6; dy6++) {
            const col = centerCol + dx6
            const row = centerRow + dy6
            if (col >= 0 && col < MAP_WIDTH && row >= 0 && row < MAP_HEIGHT && worldTerrain.getPixel(col, row) == 3) {
                const px2 = col * 16 + 8
                const py2 = row * 16 + 8
                const distX = myEnemy.x - px2
                const distY = myEnemy.y - py2
                const distance = distX * distX + distY * distY
                if (distance < nearestDistance) {
                    nearestDistance = distance
                    coastX = px2
                    coastY = py2
                }
            }
        }
    }
if (nearestDistance < 80 * 80) {
        awayX = myEnemy.x - coastX
        awayY = myEnemy.y - coastY
        length = Math.sqrt(awayX * awayX + awayY * awayY)
        if (length < 1) {
            awayX = 1
            awayY = 0
            length = 1
        }
        myEnemy.setVelocity(awayX / length * 65, awayY / length * 65)
    } else {
        chaseX = mySprite.x - myEnemy.x
        chaseY = mySprite.y - myEnemy.y
        chaseLength = Math.sqrt(chaseX * chaseX + chaseY * chaseY)
        if (chaseLength > 1) {
            myEnemy.setVelocity(chaseX / chaseLength * 45, chaseY / chaseLength * 45)
        } else {
            myEnemy.setVelocity(0, 0)
        }
    }
})
