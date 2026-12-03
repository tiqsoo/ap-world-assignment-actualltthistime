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
function createFortImage (variant: number) {
    return variant == 2 ? images.atlantic_trade_route_assets.fortVariant2 : images.atlantic_trade_route_assets.fort.clone()
}
function createShipImage (pirate: boolean) {
    return pirate ? images.atlantic_trade_route_assets.pirateShip : images.atlantic_trade_route_assets.ship.clone()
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
// Also check distance from the harbor so delivery is not missed
// if the sprites do not overlap.
sprites.onOverlap(SpriteKind.Player, SpriteKind.HomePort, function (player2, port) {
    completeLondonDelivery()
})
function createColonyImage () {
    return null.clone()
}
// Cargo is picked up on foot after talking to the trader.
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
            // Leave the ship by the dock and switch to the sailor.
            sailorMode = true
            compassBoostTicks = 0
            compassReady = true
            setSailorTerrainMode(true)
            mySprite.setVelocity(0, 0)
            controller.moveSprite(mySprite, 0, 0)
            mySprite.setFlag(SpriteFlag.Invisible, true)
            // Move the pirate offshore while the player explores.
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
            // Return to the ship.
            setSailorTerrainMode(false)
            sailor.destroy()
            sailorMode = false
            // Put the ship back on open water
            // beside the dock before switching back to ship controls.
            tiles.placeOnTile(mySprite, tiles.getTileLocation(60, 72))
            mySprite.setFlag(SpriteFlag.Invisible, false)
            controller.moveSprite(mySprite, NORMAL_SHIP_SPEED, NORMAL_SHIP_SPEED)
            myEnemy.setFlag(SpriteFlag.Invisible, false)
            // Start the pirate timer after leaving the dock.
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
function setSailorTerrainMode (onFoot: boolean) {
    // Update collision around the colony when switching between ship and sailor.
    for (let x20 = 0; x20 <= MAP_WIDTH - 1; x20++) {
        for (let y16 = 0; y16 <= MAP_HEIGHT - 1; y16++) {
            tileIndex2 = worldTerrain.getPixel(x20, y16)
            boundary = x20 == 0 || y16 == 0 || x20 == MAP_WIDTH - 1 || y16 == MAP_HEIGHT - 1
            if (onFoot) {
                // The sailor walks on land and coast, never into ocean, forest,
                // shallow surf, the route marker, or mountains.
                tiles.setWallAt(tiles.getTileLocation(x20, y16), boundary || tileIndex2 == 1 || tileIndex2 == 4 || tileIndex2 == 5 || tileIndex2 == 6 || tileIndex2 == 7)
            } else {
                // The ship sails on water and shallow water; all land is solid.
                tiles.setWallAt(tiles.getTileLocation(x20, y16), boundary || tileIndex2 == 2 || tileIndex2 == 3 || tileIndex2 == 4 || tileIndex2 == 7)
            }
        }
    }
    if (onFoot) {
        // Buildings and props block the sailor.
        tiles.setWallAt(tiles.getTileLocation(COLONY_NPC_COL, COLONY_NPC_ROW), true)
        tiles.setWallAt(tiles.getTileLocation(COLONY_COL, COLONY_ROW), true)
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
    prop = sprites.create(createColonyDecoration(kind), SpriteKind.ColonyDecoration)
    prop.z = 16
    tiles.placeOnTile(prop, tiles.getTileLocation(col, row))
}
function createSailorImage () {
    return createNoobImage(false)
}
function createCargoImage () {
    return null.clone()
}
function createDockImage () {
    return null.clone()
}
function createColonyDecoration (kind: number) {
    if (kind == 0) {
        return null.clone()
    }
    if (kind == 1) {
        return null.clone()
    }
    if (kind == 2) {
        return null.clone()
    }
    return null.clone()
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
// End the game when the player runs out of lives.
info.onLifeZero(function () {
    game.splash("VOYAGE LOST", "No lives remain. Your voyage is over.")
    game.over(false)
})
function createNoobImage (trader: boolean) {
    return trader ? images.atlantic_trade_route_assets.trader : images.atlantic_trade_route_assets.sailor.clone()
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
        for (let x = minX; x <= maxX; x++) {
            for (let y = minY; y <= maxY; y++) {
                if (pointInPolygon(x, y, continentPoints, offset, pointCount)) {
                    mapImage.setPixel(x, y, 2)
                }
            }
        }
offset += pointCount * 2
    }
    coastMask = image.create(MAP_WIDTH, MAP_HEIGHT)
    coastMask.fill(0)
    for (let x2 = 1; x2 < MAP_WIDTH - 1; x2++) {
        for (let y2 = 1; y2 < MAP_HEIGHT - 1; y2++) {
            if (mapImage.getPixel(x2, y2) == 2) {
                if (
                    mapImage.getPixel(x2 - 1, y2) == 1 ||
                    mapImage.getPixel(x2 + 1, y2) == 1 ||
                    mapImage.getPixel(x2, y2 - 1) == 1 ||
                    mapImage.getPixel(x2, y2 + 1) == 1
                ) {
                    coastMask.setPixel(x2, y2, 1)
                }
            }
        }
    }
for (let x3 = 1; x3 < MAP_WIDTH - 1; x3++) {
        for (let y3 = 1; y3 < MAP_HEIGHT - 1; y3++) {
            if (coastMask.getPixel(x3, y3) == 1) {
                mapImage.setPixel(x3, y3, 3)
            }
        }
    }
// Forests and mountains are placed in groups.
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
    for (let x4 = 2; x4 < MAP_WIDTH - 2; x4++) {
        for (let y4 = 2; y4 < MAP_HEIGHT - 2; y4++) {
            if (mapImage.getPixel(x4, y4) == 2) {
                for (let l = 0; l < forestCenters.length; l++) {
                    const f = forestCenters[l]
                    const dx = (x4 - f[0]) / f[2], dy = (y4 - f[1]) / f[3]
                    if (dx * dx + dy * dy < 1) mapImage.setPixel(x4, y4, 4)
                }
                for (let m = 0; m < mountainCenters.length; m++) {
                    const n = mountainCenters[m]
                    const dx2 = (x4 - n[0]) / n[2], dy2 = (y4 - n[1]) / n[3]
                    if (dx2 * dx2 + dy2 * dy2 < 1 && (x4 + y4) % 3 != 0) mapImage.setPixel(x4, y4, 7)
                }
            }
        }
    }
for (let x5 = 1; x5 < MAP_WIDTH - 1; x5++) {
        for (let y5 = 1; y5 < MAP_HEIGHT - 1; y5++) {
            if (mapImage.getPixel(x5, y5) == 1) {
                let nearLand = false
                for (let dx3 = -1; dx3 <= 1; dx3++) for (let dy3 = -1; dy3 <= 1; dy3++) {
                    if (mapImage.getPixel(x5 + dx3, y5 + dy3) == 3) nearLand = true
                }
                if (nearLand) mapImage.setPixel(x5, y5, 5)
            }
        }
    }
for (let x6 = 93; x6 <= 103; x6++) {
        for (let y6 = 31; y6 <= 45; y6++) {
            const dx4 = (x6 - 98) / 5
            const dy4 = (y6 - 38) / 7
            if (dx4 * dx4 + dy4 * dy4 <= 1) mapImage.setPixel(x6, y6, 1)
        }
    }
// Route marker pointing toward the Caribbean.
    if (mapImage.getPixel(75, 56) == 1 || mapImage.getPixel(75, 56) == 5) {
        mapImage.setPixel(75, 56, 6)
    }
    transparentTile = image.create(16, 16)
    transparentTile.fill(0)
    // Ocean tile.
    waterTile = image.create(16, 16)
    waterTile.fill(8)
    for (let y7 = 1; y7 < 16; y7 += 4) {
        const start = (y7 % 8 == 1) ? 2 : 7
        for (let x7 = start; x7 < start + 5; x7++) {
            waterTile.setPixel(x7, y7, 9)
            if (x7 < 15) waterTile.setPixel(x7 + 1, y7, 9)
        }
        waterTile.setPixel(start + 1, y7 + 1, 6)
    }
waterTile.setPixel(14, 12, 9)
    waterTile.setPixel(15, 12, 9)
    // Grass tile.
    landTile = image.create(16, 16)
    landTile.fill(7)
    for (let x8 = 2; x8 <= 5; x8++) landTile.setPixel(x8, 3, 6)
landTile.setPixel(3, 4, 6)
    landTile.setPixel(10, 10, 6)
    landTile.setPixel(11, 10, 6)
    landTile.setPixel(10, 11, 6)
    landTile.setPixel(6, 14, 5)
    // Beach tile.
    coastTile = image.create(16, 16)
    coastTile.fill(5)
    for (let x9 = 0; x9 <= 15; x9++) {
        if (x9 % 4 != 1) {
            coastTile.setPixel(x9, 2 + x9 % 3, 13)
        }
        if (x9 % 5 == 0) {
            coastTile.setPixel(x9, 5 + x9 % 4, 6)
        }
    }
    for (let x10 = 2; x10 < 14; x10 += 4) coastTile.setPixel(x10, 12, 4)
// Forest tile.
    forestTile = image.create(16, 16)
    forestTile.fill(7)
    for (let y8 = 2; y8 <= 7; y8++) for (let x11 = 2; x11 <= 7; x11++) {
        if (Math.abs(x11 - 4) + Math.abs(y8 - 4) <= 4) forestTile.setPixel(x11, y8, 6)
    }
for (let y9 = 8; y9 <= 13; y9++) for (let x12 = 9; x12 <= 14; x12++) {
        if (Math.abs(x12 - 11) + Math.abs(y9 - 10) <= 4) forestTile.setPixel(x12, y9, 6)
    }
forestTile.setPixel(4, 5, 7)
    forestTile.setPixel(11, 11, 7)
    forestTile.setPixel(5, 7, 14)
    forestTile.setPixel(12, 13, 14)
    // Shallow-water tile.
    shallowTile = image.create(16, 16)
    shallowTile.fill(6)
    for (let y10 = 2; y10 < 15; y10 += 5) for (let x13 = 1 + (y10 % 3); x13 < 14; x13 += 6) {
        shallowTile.setPixel(x13, y10, 9); shallowTile.setPixel(x13 + 1, y10, 9)
    }
shallowTile.setPixel(3, 12, 8)
    shallowTile.setPixel(4, 12, 8)
    // Route arrow.
    routeTile = image.create(16, 16)
    routeTile.fill(8)
    routeTile.setPixel(12, 2, 9)
    routeTile.setPixel(13, 2, 9)
    routeTile.setPixel(2, 14, 9)
    routeTile.setPixel(3, 14, 9)
    for (let o = 0; o <= 7; o++) {
        x14 = 12 - o
        y11 = 2 + o
        routeTile.setPixel(x14 + 1, y11, 4)
        routeTile.setPixel(x14, y11 - 1, 4)
        routeTile.setPixel(x14 - 1, y11 - 1, 4)
        routeTile.setPixel(x14 - 2, y11, 4)
        routeTile.setPixel(x14 - 1, y11 + 1, 4)
    }
    for (let p = 0; p <= 7; p++) {
        x15 = 12 - p
        y12 = 2 + p
        routeTile.setPixel(x15, y12, 5)
        routeTile.setPixel(x15 - 1, y12, 5)
    }
    for (let q = 0; q <= 6; q++) {
        routeTile.setPixel(2, 5 + q, 4)
        routeTile.setPixel(3 + q, 11, 4)
    }
    for (let r = 0; r <= 6; r++) {
        routeTile.setPixel(3, 5 + r, 5)
        routeTile.setPixel(4 + r, 10, 5)
    }
    // Mountain tile.
    mountainTile = image.create(16, 16)
    mountainTile.fill(7)
    for (let y13 = 3; y13 <= 12; y13++) {
        const half = Math.floor((y13 - 3) * 0.8)
        for (let x16 = 7 - half; x16 <= 7 + half; x16++) {
            if (x16 >= 1 && x16 <= 14) mountainTile.setPixel(x16, y13, y13 < 8 ? 13 : 12)
        }
    }
for (let x17 = 5; x17 <= 9; x17++) mountainTile.setPixel(x17, 7, 1)
mountainTile.setPixel(7, 4, 1)
    mountainTile.setPixel(6, 10, 14)
    mountainTile.setPixel(8, 11, 14)
    worldTerrain = mapImage
    const mapData = control.createBuffer(4 + MAP_WIDTH * MAP_HEIGHT)
mapData.setNumber(NumberFormat.UInt16LE, 0, MAP_WIDTH)
mapData.setNumber(NumberFormat.UInt16LE, 2, MAP_HEIGHT)
for (let y14 = 0; y14 <= MAP_HEIGHT - 1; y14++) {
        for (let x18 = 0; x18 <= MAP_WIDTH - 1; x18++) {
            mapData.setNumber(NumberFormat.UInt8LE, 4 + y14 * MAP_WIDTH + x18, mapImage.getPixel(x18, y14))
        }
    }
    const world = tiles.createTilemap(mapData, mapImage, [transparentTile, waterTile, landTile, coastTile, forestTile, shallowTile, routeTile, mountainTile], TileScale.Sixteen)
tiles.setCurrentTilemap(world)
    for (let x19 = 0; x19 <= MAP_WIDTH - 1; x19++) {
        for (let y15 = 0; y15 <= MAP_HEIGHT - 1; y15++) {
            tileIndex = mapImage.getPixel(x19, y15)
            if (tileIndex == 2 || tileIndex == 3 || tileIndex == 4 || tileIndex == 7 || x19 == 0 || y15 == 0 || x19 == MAP_WIDTH - 1 || y15 == MAP_HEIGHT - 1) {
                tiles.setWallAt(tiles.getTileLocation(x19, y15), true)
            }
        }
    }
}
function createTraderImage () {
    return createNoobImage(true)
}
function createUnionJackPortImage () {
    return null.clone()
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
let length = 0
let awayY = 0
let awayX = 0
let nearestDistance = 0
let centerRow = 0
let centerCol = 0
let alertLength = 0
let alertY = 0
let alertX = 0
let sailedY = 0
let sailedX = 0
let tileIndex = 0
let mountainTile: Image = null
let y12 = 0
let x15 = 0
let y11 = 0
let x14 = 0
let routeTile: Image = null
let shallowTile: Image = null
let forestTile: Image = null
let coastTile: Image = null
let landTile: Image = null
let waterTile: Image = null
let transparentTile: Image = null
let mountainCenters: number[][] = []
let forestCenters: number[][] = []
let coastMask: Image = null
let py = 0
let px = 0
let minY = 0
let minX = 0
let pointCount = 0
let mapImage: Image = null
let continentPoints: number[] = []
let pirateHitLock = false
let prop: Sprite = null
let boundary = false
let tileIndex2 = 0
let pirateHuntPending = false
let pirateGraceTicks = 0
let shipBoardingY = 0
let shipBoardingX = 0
let pirateAlerted = false
let dy5 = 0
let dx5 = 0
let traderSpoken = false
let compassBoostTicks = 0
let sailorMode = false
let cargoSpawned = false
let myEnemy: Sprite = null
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
let MAP_HEIGHT = 0
let MAP_WIDTH = 0
let hasCargo = false
let coastY = 0
let coastX = 0
let maxY = 0
let maxX = 0
let offset = 0
let inside = false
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
// Add a few buildings and props around the colony.
placeColonyDecoration(0, 49, 67)
placeColonyDecoration(1, 51, 66)
placeColonyDecoration(2, 55, 69)
placeColonyDecoration(3, 51, 70)
game.showLongText("Captain, sail from London to the British Caribbean colony. Use the arrow keys to steer. At the wooden pier, press A to go ashore. Walk inland, speak to the colonial trader with A, and collect the cargo crate for +10 points. Return to the pier and press A to board your ship. Sail back to London for +50 points and victory. Avoid the pirate ship: each collision costs a life and drops carried cargo. Press B for a temporary compass speed boost. The pirate avoids coastlines.", DialogLayout.Bottom)
// Keep the pirate out of shallow water and land.
game.onUpdateInterval(100, function () {
    // Check the harbor by distance too, in case the sprites do not overlap.
    if (hasCargo && !(sailorMode) && distanceToTile(mySprite, HOME_PORT_COL, HOME_PORT_ROW) <= 40) {
        completeLondonDelivery()
        return
    }
    // End the speed boost.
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
        // The pirate waits offshore while the player is ashore.
        myEnemy.setVelocity(0, 0)
        return
    }
    if (pirateHuntPending) {
        // Give the player a short head start. The pirate starts chasing
        // after four seconds and once the ship leaves the dock.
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
        // Start the chase after the delay.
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
