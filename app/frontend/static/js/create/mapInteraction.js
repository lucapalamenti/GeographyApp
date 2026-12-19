import createUtil from "./createUtil.js";

import { showOutline, setRegionTypePanel, resetSelectionBtn, mapOutline, svg, selectedList, topLeft, topRight, bottomLeft, bottomRight, center, transformRegionsOutline } from "./documentElements-create.js";
import { zoom } from "../mapManipulations.js";
import { capitalizeFirst, debounce, idToInput } from "../util/util.js";

let dragging = false;

resetSelectionBtn.onclick = () => { createUtil.deselectAll(); };

// Handle user selecting a new region type selector
setRegionTypePanel.addEventListener('click', e => {
    if ( e.target.tagName === "BUTTON" ) {
        const paths = createUtil.getSelectedRegions();
        if ( paths.length > 0 ) {
            for ( const path of paths ) {
                path.classList.remove( ...globalThis.regionTypes, "invisible" );
                path.classList.add( e.target.id.substring( 0, e.target.id.length - 4 ) );
            }
            updateSelectionList();
            createUtil.deselectAll();
            createUtil.refreshRegionSelection();
            if ( createUtil.getCenteredRegions().length > 0 ) {
                createUtil.updateOutline();
            } else {
                mapOutline.style.visibility = "hidden";
            }
        }
    }
});

svg.addEventListener('pointerdown', pointer => {
    if ( pointer.button === 0 ) {
        dragging = true;
        if ( pointer.target.tagName === "path" ) {
            pointer.target.classList.toggle("selected");
            createUtil.refreshRegionSelection();
        }
    }
});
svg.addEventListener('pointerover', pointer => {
    if ( pointer.buttons === 1 && dragging && pointer.target.tagName === "path" ) {
        pointer.target.classList.add("selected");
        createUtil.refreshRegionSelection();
    }
});
svg.addEventListener('contextmenu', e => {
    e.preventDefault();
    zoom( e, svg );
});

document.addEventListener('pointerup', pointer => {
    if ( dragging && pointer.button === 0 ) {
        dragging = false;
    }
    if ( moving ) {
        moving = false;
    }
});

showOutline.addEventListener('change', e => {
    if ( showOutline.checked ) {
        mapOutline.style.visibility = "visible";
    } else {
        mapOutline.style.visibility = "hidden";
    }
});


let moving = false;
/** @type {DOMRect} */
let startBBox;
let translateX = 0, translateY = 0;
center.addEventListener("pointerdown", e => {
    moving = true;
    translateX = 0;
    translateY = 0;
    startBBox = transformRegionsOutline.getBBox();
});

svg.addEventListener("pointermove", e => {
    if ( moving ) {
        const point = new DOMPoint( e.clientX, e.clientY );
        const svgPoint = point.matrixTransform( svg.getScreenCTM().inverse() );
        const startX = startBBox.x + startBBox.width / 2;
        const startY = startBBox.y + startBBox.height / 2;
        translateX = svgPoint.x - startX;
        translateY = svgPoint.y - startY;
        transformRegionsOutline.style.transform = `translate( ${translateX}px, ${translateY}px )`;
        updateSelectionPosition( translateX, translateY );
    }
});

const updateSelectionPosition = debounce( (translateX, translateY) => {
    const selectedRegions = svg.querySelectorAll( 'PATH.selected' );
    for ( const region of selectedRegions ) {
        region.style.transform = `translate( ${translateX}px, ${translateY}px )`;
    }
}, 25);

/**
 * Reset selected regions list and add all currently selected regions
 */
function updateSelectionList() {
    selectedList.innerHTML = "";
    selectedList.style.display = "flex";
    for ( const type of globalThis.regionTypes ) {
        const sort = {};
        const regions = svg.querySelectorAll(`PATH.${type}`);
        if ( regions.length ) {
            // Create type header
            const h3 = document.createElement('H3');
            h3.textContent = capitalizeFirst( type );
            selectedList.appendChild( h3 );
            // Add regions to its parent's list
            regions.forEach( pathElement => {
                let parentGroupId = pathElement.parentElement.parentElement.id;
                // If this parent doesnt yet have any selected regions, initialize its array
                sort[parentGroupId] = sort[parentGroupId] ? sort[parentGroupId].concat( pathElement.id ) : [pathElement.id];
            });
            // Iterate through selected regions and desplay them
            Object.entries( sort ).forEach( ([parentName, regionNames]) => {
                // Create header
                const h5 = document.createElement('H5');
                h5.textContent = `${idToInput( parentName )} (${regionNames.length})`;
                selectedList.appendChild( h5 );
                // Create div list section
                const div = document.createElement('DIV');
                div.classList.add("list-1");
                selectedList.appendChild( div );
                // Add each selected region to the list
                for ( const name of regionNames ) {
                    const p = document.createElement('P');
                    p.textContent = idToInput( name );
                    div.appendChild( p );
                };
            });
        }
    }
    
    // If no regions are selected, hide container
    if ( selectedList.innerHTML === "" ) selectedList.style.display = "none";
}