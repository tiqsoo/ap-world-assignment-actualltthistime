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
// Step 2: 200x200 world map dimensions & terrain builder
const MAP_WIDTH = 200
const MAP_HEIGHT = 200
function pointInPolygon(x: number, y: number, points: number[], start: number, pointCount: number): boolean {
    let inside = false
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


// Step 1: Sprite asset cloning helpers (keeps exact assets, variants, and z-order)
function cloneAsset(assetImg: Image): Image {
    return assetImg.clone()
}

function createShipImage(pirate: boolean): Image {
    const assetImg = pirate ? images.atlantic_trade_route_assets.pirateShip : images.atlantic_trade_route_assets.ship
    return cloneAsset(assetImg)
}

function createUnionJackPortImage(): Image {
    return cloneAsset(images.atlantic_trade_route_assets.unionJackPort)
}

function createCargoImage(): Image {
    return cloneAsset(images.atlantic_trade_route_assets.cargo)
}

function createFortImage(variant: number): Image {
    const assetImg = variant == 2 ? images.atlantic_trade_route_assets.fortVariant2 : images.atlantic_trade_route_assets.fort
    return cloneAsset(assetImg)
}

function createColonyImage(): Image {
    return cloneAsset(images.atlantic_trade_route_assets.colony)
}

function createColonyDecoration(kind: number): Image {
    if (kind == 0) return cloneAsset(images.atlantic_trade_route_assets.palmTree)
    if (kind == 1) return cloneAsset(images.atlantic_trade_route_assets.storehouse)
    if (kind == 2) return cloneAsset(images.atlantic_trade_route_assets.marketStall)
    return cloneAsset(images.atlantic_trade_route_assets.cratesAndBarrel)
}

function placeColonyDecoration(kind: number, col: number, row: number): void {
    const prop = sprites.create(createColonyDecoration(kind), SpriteKind.ColonyDecoration)
    prop.z = 16
    tiles.placeOnTile(prop, tiles.getTileLocation(col, row))
}

function createNoobImage(trader: boolean): Image {
    const assetImg = trader ? images.atlantic_trade_route_assets.trader : images.atlantic_trade_route_assets.sailor
    return cloneAsset(assetImg)
}

function createTraderImage(): Image {
    return createNoobImage(true)
}

function createSailorImage(): Image {
    return createNoobImage(false)
}

function createDockImage(): Image {
    return cloneAsset(images.atlantic_trade_route_assets.dock)
}

let worldTerrain: Image

function buildWorldMap(): void {
    const continentPoints: number[] = [
        21, 8, 18, 16, 11, 27, 9, 38, 12, 47, 9, 59, 16, 65, 25, 61, 34, 68, 42, 64, 51, 57, 55, 54,
        63, 48, 67, 43, 61, 37, 57, 32, 51, 26, 48, 21, 43, 15, 40, 11, 32, 7, 27, 8, 51, 3, 62, 1,
        73, 6, 77, 15, 71, 24, 62, 22, 56, 17, 52, 10, 11, 45, 59, 51, 61, 55, 66, 58, 72, 62, 77, 65,
        83, 62, 87, 58, 83, 55, 77, 51, 72, 48, 67, 17, 62, 83, 71, 84, 78, 91, 82, 101, 81, 113, 77, 127,
        74, 140, 69, 153, 64, 166, 59, 176, 55, 169, 54, 155, 51, 141, 49, 127, 48, 113, 51, 100, 56, 90, 14, 96,
        28, 102, 23, 109, 22, 115, 25, 121, 22, 127, 25, 132, 31, 130, 37, 124, 40, 119, 38, 113, 42, 107, 40, 101,
        42, 96, 37, 6, 91, 31, 94, 29, 96, 32, 95, 36, 92, 36, 90, 33, 16, 105, 45, 115, 44, 125, 48, 133,
        55, 138, 65, 136, 78, 131, 91, 126, 104, 121, 117, 115, 126, 109, 118, 106, 105, 102, 92, 99, 79, 98, 66, 101,
        55, 18, 128, 20, 140, 13, 154, 13, 167, 16, 180, 14, 192, 22, 197, 31, 193, 42, 186, 48, 179, 45, 172, 51,
        164, 48, 156, 55, 147, 52, 140, 57, 132, 50, 126, 41, 124, 31, 7, 139, 54, 147, 57, 153, 65, 154, 75, 149,
        83, 145, 76, 142, 67, 7, 154, 66, 164, 67, 172, 73, 175, 81, 169, 84, 162, 80, 157, 75, 5, 185, 48, 190,
        47, 193, 53, 190, 58, 186, 55, 9, 158, 121, 170, 117, 182, 122, 190, 132, 187, 144, 178, 151, 166, 151, 157, 143,
        154, 132, 5, 128, 115, 131, 121, 130, 133, 127, 137, 125, 127, 5, 85, 23, 89, 21, 92, 24, 90, 27, 86, 27,
    ]
    const mapImage = image.create(MAP_WIDTH, MAP_HEIGHT)
    mapImage.fill(1)
    let offset = 0
    while (offset < continentPoints.length) {
        const pointCount = continentPoints[offset]
        offset += 1
        let minX = MAP_WIDTH - 1
        let maxX = 0
        let minY = MAP_HEIGHT - 1
        let maxY = 0
        for (let k = 0; k < pointCount; k++) {
            const px = continentPoints[offset + k * 2]
            const py = continentPoints[offset + k * 2 + 1]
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
    const coastMask = image.create(MAP_WIDTH, MAP_HEIGHT)
    coastMask.fill(0)
    for (let x = 1; x < MAP_WIDTH - 1; x++) {
        for (let y = 1; y < MAP_HEIGHT - 1; y++) {
            if (mapImage.getPixel(x, y) == 2) {
                if (
                    mapImage.getPixel(x - 1, y) == 1 ||
                    mapImage.getPixel(x + 1, y) == 1 ||
                    mapImage.getPixel(x, y - 1) == 1 ||
                    mapImage.getPixel(x, y + 1) == 1
                ) {
                    coastMask.setPixel(x, y, 1)
                }
            }
        }
    }
    for (let x = 1; x < MAP_WIDTH - 1; x++) {
        for (let y = 1; y < MAP_HEIGHT - 1; y++) {
            if (coastMask.getPixel(x, y) == 1) {
                mapImage.setPixel(x, y, 3)
            }
        }
    }
    // Forests and mountains are placed in groups.
    const forestCenters = [[28,28,11,8],[49,43,10,7],[68,29,9,7],[82,77,10,8],
        [102,91,8,12],[132,112,12,7],[158,44,11,8],[177,163,9,8],[42,155,8,11]]
    const mountainCenters = [[35,48,6,4],[74,83,7,4],[119,105,6,5],[151,129,8,4],[185,174,5,4]]
    for (let x = 2; x < MAP_WIDTH - 2; x++) {
        for (let y = 2; y < MAP_HEIGHT - 2; y++) {
            if (mapImage.getPixel(x, y) == 2) {
                for (let i = 0; i < forestCenters.length; i++) {
                    const f = forestCenters[i]
                    const dx = (x - f[0]) / f[2], dy = (y - f[1]) / f[3]
                    if (dx * dx + dy * dy < 1) mapImage.setPixel(x, y, 4)
                }
                for (let i = 0; i < mountainCenters.length; i++) {
                    const m = mountainCenters[i]
                    const dx = (x - m[0]) / m[2], dy = (y - m[1]) / m[3]
                    if (dx * dx + dy * dy < 1 && (x + y) % 3 != 0) mapImage.setPixel(x, y, 7)
                }
            }
        }
    }
    // Add shallow water along the coast.
    for (let x = 1; x < MAP_WIDTH - 1; x++) {
        for (let y = 1; y < MAP_HEIGHT - 1; y++) {
            if (mapImage.getPixel(x, y) == 1) {
                let nearLand = false
                for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
                    if (mapImage.getPixel(x + dx, y + dy) == 3) nearLand = true
                }
                if (nearLand) mapImage.setPixel(x, y, 5)
            }
        }
    }
    // Leave a small harbor on the British coast.
    for (let x = 93; x <= 103; x++) {
        for (let y = 31; y <= 45; y++) {
            const dx = (x - 98) / 5
            const dy = (y - 38) / 7
            if (dx * dx + dy * dy <= 1) mapImage.setPixel(x, y, 1)
        }
    }
    // Route marker pointing toward the Caribbean.
    if (mapImage.getPixel(75, 56) == 1 || mapImage.getPixel(75, 56) == 5) {
        mapImage.setPixel(75, 56, 6)
    }
    const transparentTile = image.create(16, 16)
    transparentTile.fill(0)
    // Ocean tile.
    const waterTile = image.create(16, 16)
    waterTile.fill(8)
    for (let y = 1; y < 16; y += 4) {
        const start = (y % 8 == 1) ? 2 : 7
        for (let x = start; x < start + 5; x++) {
            waterTile.setPixel(x, y, 9)
            if (x < 15) waterTile.setPixel(x + 1, y, 9)
        }
        waterTile.setPixel(start + 1, y + 1, 6)
    }
    waterTile.setPixel(14, 12, 9); waterTile.setPixel(15, 12, 9)

    // Grass tile.
    const landTile = image.create(16, 16)
    landTile.fill(7)
    for (let x = 2; x <= 5; x++) landTile.setPixel(x, 3, 6)
    landTile.setPixel(3, 4, 6); landTile.setPixel(10, 10, 6)
    landTile.setPixel(11, 10, 6); landTile.setPixel(10, 11, 6)
    landTile.setPixel(6, 14, 5)

    // Beach tile.
    const coastTile = image.create(16, 16)
    coastTile.fill(5)
    for (let x = 0; x < 16; x++) {
        if (x % 4 != 1) coastTile.setPixel(x, 2 + (x % 3), 13)
        if (x % 5 == 0) coastTile.setPixel(x, 5 + (x % 4), 6)
    }
    for (let x = 2; x < 14; x += 4) coastTile.setPixel(x, 12, 4)

    // Forest tile.
    const forestTile = image.create(16, 16)
    forestTile.fill(7)
    for (let y = 2; y <= 7; y++) for (let x = 2; x <= 7; x++) {
        if (Math.abs(x - 4) + Math.abs(y - 4) <= 4) forestTile.setPixel(x, y, 6)
    }
    for (let y = 8; y <= 13; y++) for (let x = 9; x <= 14; x++) {
        if (Math.abs(x - 11) + Math.abs(y - 10) <= 4) forestTile.setPixel(x, y, 6)
    }
    forestTile.setPixel(4, 5, 7); forestTile.setPixel(11, 11, 7)
    forestTile.setPixel(5, 7, 14); forestTile.setPixel(12, 13, 14)

    // Shallow-water tile.
    const shallowTile = image.create(16, 16)
    shallowTile.fill(6)
    for (let y = 2; y < 15; y += 5) for (let x = 1 + (y % 3); x < 14; x += 6) {
        shallowTile.setPixel(x, y, 9); shallowTile.setPixel(x + 1, y, 9)
    }
    shallowTile.setPixel(3, 12, 8); shallowTile.setPixel(4, 12, 8)

    // Route arrow.
    const routeTile = image.create(16, 16)
    routeTile.fill(8)
    routeTile.setPixel(12, 2, 9); routeTile.setPixel(13, 2, 9)
    routeTile.setPixel(2, 14, 9); routeTile.setPixel(3, 14, 9)
    for (let i = 0; i <= 7; i++) {
        const x = 12 - i
        const y = 2 + i
        routeTile.setPixel(x + 1, y, 4)
        routeTile.setPixel(x, y - 1, 4)
        routeTile.setPixel(x - 1, y - 1, 4)
        routeTile.setPixel(x - 2, y, 4)
        routeTile.setPixel(x - 1, y + 1, 4)
    }
    for (let i = 0; i <= 7; i++) {
        const x = 12 - i
        const y = 2 + i
        routeTile.setPixel(x, y, 5)
        routeTile.setPixel(x - 1, y, 5)
    }
    for (let i = 0; i <= 6; i++) {
        routeTile.setPixel(2, 5 + i, 4)
        routeTile.setPixel(3 + i, 11, 4)
    }
    for (let i = 0; i <= 6; i++) {
        routeTile.setPixel(3, 5 + i, 5)
        routeTile.setPixel(4 + i, 10, 5)
    }

    // Mountain tile.
    const mountainTile = image.create(16, 16)
    mountainTile.fill(7)
    for (let y = 3; y <= 12; y++) {
        const half = Math.floor((y - 3) * 0.8)
        for (let x = 7 - half; x <= 7 + half; x++) {
            if (x >= 1 && x <= 14) mountainTile.setPixel(x, y, y < 8 ? 13 : 12)
        }
    }
    for (let x = 5; x <= 9; x++) mountainTile.setPixel(x, 7, 1)
    mountainTile.setPixel(7, 4, 1); mountainTile.setPixel(6, 10, 14); mountainTile.setPixel(8, 11, 14)

    worldTerrain = mapImage
    const mapData = control.createBuffer(4 + MAP_WIDTH * MAP_HEIGHT)
    mapData.setNumber(NumberFormat.UInt16LE, 0, MAP_WIDTH)
    mapData.setNumber(NumberFormat.UInt16LE, 2, MAP_HEIGHT)
    for (let y = 0; y < MAP_HEIGHT; y++) {
        for (let x = 0; x < MAP_WIDTH; x++) {
            mapData.setNumber(NumberFormat.UInt8LE, 4 + y * MAP_WIDTH + x, mapImage.getPixel(x, y))
        }
    }
    const world = tiles.createTilemap(mapData, mapImage, [transparentTile, waterTile, landTile, coastTile, forestTile, shallowTile, routeTile, mountainTile], TileScale.Sixteen)
    tiles.setCurrentTilemap(world)
    for (let x = 0; x < MAP_WIDTH; x++) {
        for (let y = 0; y < MAP_HEIGHT; y++) {
            const tileIndex = mapImage.getPixel(x, y)
            if (tileIndex == 2 || tileIndex == 3 || tileIndex == 4 || tileIndex == 7 || x == 0 || y == 0 || x == MAP_WIDTH - 1 || y == MAP_HEIGHT - 1) {
                tiles.setWallAt(tiles.getTileLocation(x, y), true)
            }
        }
    }
}
const PLAYER_START_COL = 95
const PLAYER_START_ROW = 35
const HOME_PORT_COL = 93
const HOME_PORT_ROW = 33
const DOCK_COL = 58
const DOCK_ROW = 72
const SAILOR_START_COL = 56
const SAILOR_START_ROW = 72
const CARGO_COL = 55
const CARGO_ROW = 74
const FORT_ONE_COL = 52
const FORT_ONE_ROW = 55
const FORT_TWO_COL = 145
const FORT_TWO_ROW = 72
const COLONY_COL = 52
const COLONY_ROW = 69
const COLONY_NPC_COL = 54
const COLONY_NPC_ROW = 71
const PIRATE_COL = 76
const PIRATE_ROW = 64
const NORMAL_SHIP_SPEED = 90
const COMPASS_BOOST_SPEED = 145
const COMPASS_BOOST_DURATION_MS = 2000
const PIRATE_DETECTION_DISTANCE = 420
let hasCargo = false
let pirateHitLock = false
let pirateAlerted = false
let pirateHuntPending = false
let pirateGraceTicks = 0
let shipBoardingX = 0
let shipBoardingY = 0
let compassReady = true
let compassBoostTicks = 0
let sailorMode = false
let traderSpoken = false
let cargoSpawned = false
let homePort: Sprite
let cargo: Sprite
let colony: Sprite
let colonyNPC: Sprite
let dockMarker: Sprite
let sailor: Sprite

game.splash("The Atlantic Trade Route", "Bring Caribbean cargo to London")
buildWorldMap()

let mySprite = sprites.create(createShipImage(false), SpriteKind.Player)
mySprite.z = 20
mySprite.setFlag(SpriteFlag.StayInScreen, false)
mySprite.setFlag(SpriteFlag.GhostThroughWalls, false)
info.setLife(3)
info.setScore(0)
tiles.placeOnTile(mySprite, tiles.getTileLocation(PLAYER_START_COL, PLAYER_START_ROW))
scene.cameraFollowSprite(mySprite)
controller.moveSprite(mySprite, NORMAL_SHIP_SPEED, NORMAL_SHIP_SPEED)

let myEnemy = sprites.create(createShipImage(true), SpriteKind.Enemy)
myEnemy.z = 20
myEnemy.setFlag(SpriteFlag.GhostThroughWalls, false)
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

function spawnCargoAtColony(): void {
    if (!cargoSpawned) {
        cargo = sprites.create(createCargoImage(), SpriteKind.Cargo)
        cargo.z = 18
        tiles.placeOnTile(cargo, tiles.getTileLocation(CARGO_COL, CARGO_ROW))
        cargoSpawned = true
    }
}

function distanceToTile(sprite: Sprite, col: number, row: number): number {
    const dx = sprite.x - (col * 16 + 8)
    const dy = sprite.y - (row * 16 + 8)
    return Math.sqrt(dx * dx + dy * dy)
}

function setSailorTerrainMode(onFoot: boolean): void {
    // Update collision around the colony when switching between ship and sailor.
    for (let x = 0; x < MAP_WIDTH; x++) {
        for (let y = 0; y < MAP_HEIGHT; y++) {
            const tileIndex = worldTerrain.getPixel(x, y)
            const boundary = x == 0 || y == 0 || x == MAP_WIDTH - 1 || y == MAP_HEIGHT - 1
            if (onFoot) {
                // The sailor walks on land and coast, never into ocean, forest,
                // shallow surf, the route marker, or mountains.
                tiles.setWallAt(tiles.getTileLocation(x, y), boundary || tileIndex == 1 || tileIndex == 4 || tileIndex == 5 || tileIndex == 6 || tileIndex == 7)
            } else {
                // The ship sails on water and shallow water; all land is solid.
                tiles.setWallAt(tiles.getTileLocation(x, y), boundary || tileIndex == 2 || tileIndex == 3 || tileIndex == 4 || tileIndex == 7)
            }
        }
    }
    if (onFoot) {
        // Buildings and props block the sailor.
        // The colony and trader sprites are larger than one tile, so block their full 2x2 footprints.
        tiles.setWallAt(tiles.getTileLocation(COLONY_NPC_COL, COLONY_NPC_ROW), true)
        tiles.setWallAt(tiles.getTileLocation(COLONY_NPC_COL + 1, COLONY_NPC_ROW), true)
        tiles.setWallAt(tiles.getTileLocation(COLONY_NPC_COL, COLONY_NPC_ROW + 1), true)
        tiles.setWallAt(tiles.getTileLocation(COLONY_NPC_COL + 1, COLONY_NPC_ROW + 1), true)
        tiles.setWallAt(tiles.getTileLocation(COLONY_COL, COLONY_ROW), true)
        tiles.setWallAt(tiles.getTileLocation(COLONY_COL + 1, COLONY_ROW), true)
        tiles.setWallAt(tiles.getTileLocation(COLONY_COL, COLONY_ROW + 1), true)
        tiles.setWallAt(tiles.getTileLocation(COLONY_COL + 1, COLONY_ROW + 1), true)
        tiles.setWallAt(tiles.getTileLocation(49, 67), true)
        tiles.setWallAt(tiles.getTileLocation(51, 66), true)
        tiles.setWallAt(tiles.getTileLocation(55, 69), true)
        tiles.setWallAt(tiles.getTileLocation(51, 70), true)
    }
}

// Keep the pirate out of shallow water and land.
game.onUpdateInterval(100, function () {
    // Check the harbor by distance too, in case the sprites do not overlap.
    if (hasCargo && !sailorMode && distanceToTile(mySprite, HOME_PORT_COL, HOME_PORT_ROW) <= 40) {
        completeLondonDelivery()
        return
    }
    // End the speed boost.
    if (compassBoostTicks > 0) {
        compassBoostTicks += -1
        if (compassBoostTicks == 0) {
            if (!sailorMode) controller.moveSprite(mySprite, NORMAL_SHIP_SPEED, NORMAL_SHIP_SPEED)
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
        const sailedX = mySprite.x - shipBoardingX
        const sailedY = mySprite.y - shipBoardingY
        if (pirateGraceTicks >= 40 && sailedX * sailedX + sailedY * sailedY >= 48 * 48) {
            pirateHuntPending = false
            pirateAlerted = true
        } else {
            myEnemy.setVelocity(0, 0)
            return
        }
    }
    // The pirate notices the ship when it gets close enough.
    const alertX = mySprite.x - myEnemy.x
    const alertY = mySprite.y - myEnemy.y
    const alertLength = Math.sqrt(alertX * alertX + alertY * alertY)
    if (!pirateAlerted && alertLength <= PIRATE_DETECTION_DISTANCE) {
        pirateAlerted = true
    }
    if (!pirateAlerted) {
        myEnemy.setVelocity(0, 0)
        return
    }
    const centerCol = Math.floor(myEnemy.x / 16)
    const centerRow = Math.floor(myEnemy.y / 16)
    let coastX = 0
    let coastY = 0
    let nearestDistance = 999999
    for (let dx = -6; dx <= 6; dx++) {
        for (let dy = -6; dy <= 6; dy++) {
            const col = centerCol + dx
            const row = centerRow + dy
            if (col >= 0 && col < MAP_WIDTH && row >= 0 && row < MAP_HEIGHT && worldTerrain.getPixel(col, row) == 3) {
                const px = col * 16 + 8
                const py = row * 16 + 8
                const distX = myEnemy.x - px
                const distY = myEnemy.y - py
                const distance = distX * distX + distY * distY
                if (distance < nearestDistance) {
                    nearestDistance = distance
                    coastX = px
                    coastY = py
                }
            }
        }
    }
    if (nearestDistance < 80 * 80) {
        let awayX = myEnemy.x - coastX
        let awayY = myEnemy.y - coastY
        let length = Math.sqrt(awayX * awayX + awayY * awayY)
        if (length < 1) {
            awayX = 1
            awayY = 0
            length = 1
        }
        myEnemy.setVelocity(awayX / length * 65, awayY / length * 65)
    } else {
        const chaseX = mySprite.x - myEnemy.x
        const chaseY = mySprite.y - myEnemy.y
        const chaseLength = Math.sqrt(chaseX * chaseX + chaseY * chaseY)
        if (chaseLength > 1) myEnemy.setVelocity(chaseX / chaseLength * 45, chaseY / chaseLength * 45)
        else myEnemy.setVelocity(0, 0)
    }
})

// Cargo is picked up on foot after talking to the trader.
sprites.onOverlap(SpriteKind.Sailor, SpriteKind.Cargo, function (walker, item) {
    if (sailorMode && traderSpoken && !hasCargo) {
        hasCargo = true
        cargoSpawned = false
        item.destroy(effects.disintegrate)
        info.changeScoreBy(10)
        game.showLongText("Cargo secured! Return to the wooden dock, press A to board, and sail back to London.", DialogLayout.Bottom)
    }
})

function completeLondonDelivery(): void {
    if (hasCargo && !sailorMode) {
        hasCargo = false
        info.changeScoreBy(50)
        game.splash("VICTORY!", "Cargo delivered. The Atlantic voyage is complete.")
        game.over(true)
    }
}

// Also check distance from the harbor so delivery is not missed
// if the sprites do not overlap.
sprites.onOverlap(SpriteKind.Player, SpriteKind.HomePort, function (player, port) {
    completeLondonDelivery()
})

// End the game when the player runs out of lives.
info.onLifeZero(function () {
    game.splash("VOYAGE LOST", "No lives remain. Your voyage is over.")
    game.over(false)
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function (player, pirate) {
    if (!pirateHitLock && !sailorMode) {
        pirateHitLock = true
        info.changeLifeBy(-1)
        player.setFlag(SpriteFlag.GhostThroughSprites, true)
        tiles.placeOnTile(player, tiles.getTileLocation(PLAYER_START_COL, PLAYER_START_ROW))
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
        player.setFlag(SpriteFlag.GhostThroughSprites, false)
        pirateHitLock = false
    }
})

// Step 3: Simplified A-button flow (docking at pier, speaking to trader, and boarding ship)
function disembarkAtColonyDock(): void {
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
    sailor.setFlag(SpriteFlag.GhostThroughWalls, false)
    tiles.placeOnTile(sailor, tiles.getTileLocation(SAILOR_START_COL, SAILOR_START_ROW))
    controller.moveSprite(sailor, 70, 70)
    scene.cameraFollowSprite(sailor)
    game.showLongText("You have docked at the British Caribbean colony. Walk inland to the trader and press A to speak. The trader will release the cargo for your return voyage.", DialogLayout.Bottom)
}

function talkToColonyTrader(): void {
    if (!traderSpoken) {
        traderSpoken = true
        spawnCargoAtColony()
        game.showLongText("Colonial trader: These colonial raw materials are bound for Britain. This trade supports mercantilism by bringing wealth and resources back to the home country. The crate is just outside the settlement. Collect it, return to your ship, and deliver it to the London home port.", DialogLayout.Bottom)
        return
    }
    game.showLongText("Colonial trader: The cargo is ready. Take it back to London and complete the Atlantic trade voyage.", DialogLayout.Bottom)
}

function boardShipFromDock(): void {
    setSailorTerrainMode(false)
    sailor.destroy()
    sailorMode = false
    // Put the ship back on open water beside the dock before switching back to ship controls.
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
    const boardingNotice = hasCargo ? "Return to London with the cargo." : "The trader is waiting inland."
    game.splash("Back aboard!", boardingNotice)
}

controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    if (!sailorMode) {
        if (distanceToTile(mySprite, DOCK_COL, DOCK_ROW) <= 40) {
            disembarkAtColonyDock()
            return
        }
        game.splash("Find the colony dock", "Sail to the wooden pier and press A.")
        return
    }

    if (distanceToTile(sailor, COLONY_NPC_COL, COLONY_NPC_ROW) <= 28) {
        talkToColonyTrader()
        return
    }

    if (distanceToTile(sailor, DOCK_COL, DOCK_ROW) <= 40) {
        boardShipFromDock()
        return
    }

    game.splash("Explore the colony", "Find the trader or return to the dock.")
})

game.showLongText("Captain, sail from London to the British Caribbean colony. Use the arrow keys to steer. At the wooden pier, press A to go ashore. Walk inland, speak to the colonial trader with A, and collect the cargo crate for +10 points. Return to the pier and press A to board your ship. Sail back to London for +50 points and victory. Avoid the pirate ship: it starts chasing when your ship gets close, and each collision costs a life and drops carried cargo. Press B for a temporary compass speed boost. The pirate avoids coastlines.", DialogLayout.Bottom)

controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
    if (compassReady && !sailorMode) {
        compassReady = false
        compassBoostTicks = COMPASS_BOOST_DURATION_MS / 100
        controller.moveSprite(mySprite, COMPASS_BOOST_SPEED, COMPASS_BOOST_SPEED)
    }
})
