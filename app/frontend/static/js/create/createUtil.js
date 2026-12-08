import { svg, mapName, mapTemplate, mapOutline, transformRegionsOutline, resizeBorder, topLeft, topRight, bottomLeft, bottomRight, center } from "./documentElements-create.js";
import { SVG_WIDTH, SVG_HEIGHT, SVG_PADDING } from "../variables.js";
import { removeClassAll } from "../util/util.js";

/**
 * Returns the PATH elements for all selected Regions
 * @returns {Array<SVGPathElement>}
 */
const getSelectedRegions = () => svg.querySelectorAll( 'PATH.selected' );

/**
 * Returns the PATH elements for all Regions that should be centered and visible on screen
 * @returns {Array<SVGPathElement>}
 */
const getCenteredRegions = () => svg.querySelectorAll( 'PATH:is(.enabled, .disabled)' );

/**
 * Find the minium and maximum X & Y values for the given regions
 * @param {Array<SVGPathElement>} regions
 * @returns {import("../typeDefs/Types.js").MapBounds}
 */
const findMinMax = ( regions ) => {
    let mapMinX = Infinity, mapMaxX = -Infinity, mapMinY = Infinity, mapMaxY = -Infinity;
    for ( const path of regions ) {
        const svgRect = path.getBBox();
        if ( svgRect.x < mapMinX ) mapMinX = svgRect.x;
        if ( svgRect.x + svgRect.width > mapMaxX ) mapMaxX = svgRect.x + svgRect.width;
        if ( svgRect.y < mapMinY ) mapMinY = svgRect.y;
        if ( svgRect.y + svgRect.height > mapMaxY ) mapMaxY = svgRect.y + svgRect.height;
    }
    return {
        mapMinX : mapMinX,
        mapMaxX : mapMaxX,
        mapMinY : mapMinY,
        mapMaxY : mapMaxY
    };
};

/**
 * Conditions for whether the map is ready to be created
 * @returns {boolean}
 */
function readyToCreate() {
    return mapName.value
        && mapTemplate.value
        && svg.querySelectorAll('PATH.enabled').length > 1;
}

function deselectAll() {
    removeClassAll( "selected", svg );
    transformRegionsOutline.style.visibility = "hidden";
}

const updateOutline = () => {
    const minMax = findMinMax( getCenteredRegions() );
    const minX = minMax.mapMinX, maxX = minMax.mapMaxX, minY = minMax.mapMinY, maxY = minMax.mapMaxY;
    let tempWidth = maxX - minX;
    let tempHeight = maxY - minY;
    const xFraction = tempWidth / SVG_WIDTH;
    const yFraction = tempHeight / SVG_HEIGHT;
    let newPadding = SVG_PADDING * ( ( xFraction > yFraction ) ? xFraction : yFraction );
    let x = minX - newPadding;
    let y = minY - newPadding;
    let width = tempWidth + 2 * newPadding;
    let height = tempHeight + 2 * newPadding;
    // Make sure outline is proportional
    if ( xFraction > yFraction ) {
        const newHeight = height * ( xFraction / yFraction );
        y -= ( newHeight - height ) / 2;
        height = newHeight;
    } else {
        const newWidth = width * ( yFraction / xFraction );
        x -= ( newWidth - width ) / 2;
        width = newWidth;
    }
    mapOutline.setAttribute('width', width);
    mapOutline.setAttribute('height', height);
    mapOutline.setAttribute('x', x);
    mapOutline.setAttribute('y', y);
};

function refreshRegionSelection() {
    if ( getSelectedRegions().length > 0 ) {
        // Update outline shapes
        const minMax = findMinMax( getSelectedRegions() );
        const minX = minMax.mapMinX, maxX = minMax.mapMaxX, minY = minMax.mapMinY, maxY = minMax.mapMaxY;
        let width = maxX - minX;
        let height = maxY - minY;
        resizeBorder.setAttribute('width', width);
        resizeBorder.setAttribute('height', height);
        resizeBorder.setAttribute('x', minX);
        resizeBorder.setAttribute('y', minY);
        topLeft.setAttribute('x', minX);
        topLeft.setAttribute('y', minY);
        topRight.setAttribute('x', maxX);
        topRight.setAttribute('y', minY);
        bottomLeft.setAttribute('x', minX);
        bottomLeft.setAttribute('y', maxY);
        bottomRight.setAttribute('x', maxX);
        bottomRight.setAttribute('y', maxY);
        center.setAttribute('cx', ( maxX + minX ) / 2 );
        center.setAttribute('cy', ( maxY + minY ) / 2 );
        transformRegionsOutline.style.visibility = "visible";
    } else {
        transformRegionsOutline.style.visibility = "hidden";
    }
}

export default {
    getSelectedRegions,
    getCenteredRegions,
    findMinMax,
    readyToCreate,
    deselectAll,
    updateOutline,
    refreshRegionSelection,
}