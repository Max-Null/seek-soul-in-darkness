/**
 * Geometry behind the built-in image viewer.
 *
 * The viewer works in three coordinate spaces:
 *
 * - **image edge** — origin at the image's top-left corner, one unit per pixel
 *   BORDER (`0 … width`, `0 … height`).
 * - **image pixel** — origin at the image's top-left corner, one unit per pixel
 *   CELL (`0 … width - 1`, `0 … height - 1`).
 * - **stage** — CSS pixels relative to the stage's top-left corner. The view
 *   renders `stage = origin + imageEdge × scale`.
 *
 * Pure (no React, no DOM) so every rule here is unit-testable.
 */
/** One pixel-border coordinate in image space (`0 … width`, `0 … height`). */
export interface EdgePoint {
    x: number;
    y: number;
}
/** One 0-based pixel cell coordinate (`0 … width - 1`, `0 … height - 1`). */
export interface PixelPoint {
    x: number;
    y: number;
}
/** The image's natural size in pixels. */
export interface ImageSize {
    width: number;
    height: number;
}
/** A stage's content size in CSS pixels. */
export interface StageSize {
    width: number;
    height: number;
}
/** One point in stage coordinates. */
export interface StagePoint {
    x: number;
    y: number;
}
/** Zoom + pan state: `stage = origin + imageEdge × scale`. */
export interface ViewTransform {
    /** CSS pixels per image pixel. */
    scale: number;
    /** Stage x of the image's left edge. */
    tx: number;
    /** Stage y of the image's top edge. */
    ty: number;
}
/** The geometric length of a measured segment, in pixels. */
export interface DistanceMeasurement {
    /** Horizontal edge difference (`b.x - a.x`). */
    dx: number;
    /** Vertical edge difference (`b.y - a.y`). */
    dy: number;
    /** Euclidean length. */
    length: number;
}
/** Smallest zoom (0.1%); below it a large document would lose its frame. */
export declare const MIN_SCALE = 0.001;
/** Largest zoom (3200%), Photoshop's own ceiling. */
export declare const MAX_SCALE = 32;
/**
 * The zoom above which the pixel grid appears (> 800%). Below 800% a 1 px
 * grid line crowds the artwork; above it each pixel cell is > 8 CSS px wide.
 */
export declare const PIXEL_GRID_MIN_SCALE = 8;
/** Target CSS px size of one transparency checkerboard square (PS Medium = 8 px). */
export declare const CHECKER_TARGET_PX = 8;
/**
 * Compute the 2×2 checkerboard tile size (in CSS px) when zoomed past the
 * pixel-grid threshold, choosing an integer N×N subdivision per image pixel
 * (`N = max(1, round(scale / 8))`) so every pixel boundary lands cleanly on a
 * checker edge with zero moiré while keeping each square close to 8 CSS px.
 * Returns `null` when the pixel grid is hidden (caller keeps fixed 16 px tile).
 * @param scale - CSS pixels per image pixel.
 * @returns the CSS `background-size` tile dimension, or `null`.
 */
export declare function checkerTileSize(scale: number): number | null;
/** Breathing room around a fitted image, in CSS pixels. */
export declare const FIT_PADDING = 16;
/**
 * How much empty stage a zoomed-in image may be pushed aside by, as a share of
 * the stage's own width/height. A percentage (not a pixel count) keeps the same
 * hand-feel whatever the sidebar's width is: the reader can always push one
 * image edge a quarter of the stage inward, so at most half the stage is blank
 * at a time. Images that fit the stage are still centered; only the axis that
 * overflows gets the allowance.
 */
export declare const OVERSCROLL_RATIO = 0.25;
/** Width of the stage edge band that triggers auto-scroll while drawing, in CSS px. */
export declare const AUTO_SCROLL_EDGE = 24;
/** Top auto-scroll speed at (and past) a stage border, in CSS px per animation frame. */
export declare const AUTO_SCROLL_MAX_STEP = 12;
/** Clamp `value` into `[min, max]` (inclusive). */
export declare function clamp(value: number, min: number, max: number): number;
/**
 * The transform that shows the whole image, centered and never upscaled past
 * 100% (a 16×16 icon should not open as a blurry 400 px square). An invalid
 * size answers the unmoved identity so the caller can render before decode.
 * @param image - the decoded image size.
 * @param stage - the stage's content size.
 * @returns the fit transform.
 */
export declare function fitTransform(image: ImageSize, stage: StageSize): ViewTransform;
/**
 * Center an image at `scale` inside the stage.
 * @param scale - CSS pixels per image pixel.
 * @param image - the decoded image size.
 * @param stage - the stage's content size.
 * @returns the centered transform.
 */
export declare function centerTransform(scale: number, image: ImageSize, stage: StageSize): ViewTransform;
/**
 * Keep the view reachable: an image smaller than the stage is centered (there
 * is nothing to pan), a larger one may be pushed up to {@link OVERSCROLL_RATIO}
 * of the stage inward on each overflowing axis, leaving blank stage there.
 * @param view - the candidate transform.
 * @param image - the decoded image size.
 * @param stage - the stage's content size.
 * @returns the clamped transform (the input object when it already fits).
 */
export declare function clampTransform(view: ViewTransform, image: ImageSize, stage: StageSize): ViewTransform;
/**
 * The view pan a drawing gesture should get this frame. Both axes are judged
 * independently. The caller still clamps the result, which stops the scroll at
 * the overscroll boundary instead of running forever.
 * @param point - the pointer in stage coordinates (may be outside the stage).
 * @param stage - the stage's content size.
 * @param edge - the trigger band width (default {@link AUTO_SCROLL_EDGE}).
 * @param maxStep - the top speed (default {@link AUTO_SCROLL_MAX_STEP}).
 * @returns the pan delta; `{ x: 0, y: 0 }` means "no scrolling".
 */
export declare function autoScrollDelta(point: StagePoint, stage: StageSize, edge?: number, maxStep?: number): StagePoint;
/**
 * Zoom around one stage point, keeping the image point under it stationary.
 * The caller still clamps the result (an edge anchor may be pulled back).
 * @param view - the current transform.
 * @param scale - the requested scale.
 * @param anchor - the stage point that must not move.
 * @returns the anchored transform.
 */
export declare function zoomAt(view: ViewTransform, scale: number, anchor: StagePoint): ViewTransform;
/**
 * Convert a stage point into image edge coordinates (fractional until snapped).
 * @param view - the current transform.
 * @param point - the stage point.
 * @returns the edge coordinates (may sit outside the image).
 */
export declare function stageToEdge(view: ViewTransform, point: StagePoint): EdgePoint;
/**
 * Convert an image edge point back into stage coordinates.
 * @param view - the current transform.
 * @param point - the edge coordinates.
 * @returns the stage point.
 */
export declare function edgeToStage(view: ViewTransform, point: EdgePoint): StagePoint;
/**
 * Snap a fractional edge point to the nearest pixel border inside the image.
 * 0 is the top/left outer border, `width`/`height` the bottom/right one.
 * @param point - the fractional edge coordinates.
 * @param image - the decoded image size.
 * @returns the snapped edge point.
 */
export declare function snapToEdge(point: EdgePoint, image: ImageSize): EdgePoint;
/**
 * The pixel cell under a stage point, or `null` when the point is outside the
 * image. Used by the hover coordinate readout.
 * @param view - the current transform.
 * @param point - the stage point.
 * @param image - the decoded image size.
 * @returns the 0-based pixel index.
 */
export declare function pixelUnderStage(view: ViewTransform, point: StagePoint, image: ImageSize): PixelPoint | null;
/**
 * Measure one segment between two snapped edge points.
 * @param a - the start edge.
 * @param b - the end edge.
 * @returns dx / dy / Euclidean length.
 */
export declare function distanceOf(a: EdgePoint, b: EdgePoint): DistanceMeasurement;
/**
 * Lock one segment to its dominant axis. A single-axis measurement may only be
 * horizontal or vertical: a mostly horizontal drag keeps the start row, a
 * mostly vertical drag keeps the start column. Ties (`|dx| === |dy|`) go
 * horizontal.
 * @param a - the fixed start edge.
 * @param b - the pointer's snapped edge.
 * @returns the end edge, moved onto the dominant axis.
 */
export declare function constrainAxis(a: EdgePoint, b: EdgePoint): EdgePoint;
/**
 * Move one endpoint of an existing segment strictly along its original
 * direction (lengthening or shortening without ever changing orientation or
 * collapsing to zero length).
 * @param fixed - the stationary endpoint in image edge coordinates.
 * @param moving - the endpoint being dragged (defines the original direction).
 * @param pointerEdge - the current pointer position in fractional image edges.
 * @param image - the decoded image size.
 * @returns the new snapped position for `moving`.
 */
export declare function resizeSegmentEndpoint(fixed: EdgePoint, moving: EdgePoint, pointerEdge: EdgePoint, image: ImageSize): EdgePoint;
/**
 * Translate a whole segment by `delta` (in fractional image edges), snapping
 * to integer pixel borders while clamping so both endpoints stay inside the
 * image and the segment keeps its exact `dx` and `dy`.
 * @param a - original start endpoint.
 * @param b - original end endpoint.
 * @param delta - pointer movement in image edges since drag start.
 * @param image - the decoded image size.
 * @returns the translated endpoints.
 */
export declare function translateSegment(a: EdgePoint, b: EdgePoint, delta: EdgePoint, image: ImageSize): {
    a: EdgePoint;
    b: EdgePoint;
};
/**
 * Distance from a point to a segment, in the segment's own units (the caller
 * passes stage-space points, so the answer is CSS px).
 * @param point - the query point.
 * @param a - the segment's start.
 * @param b - the segment's end.
 * @returns the shortest distance to the segment.
 */
export declare function distanceToSegment(point: StagePoint, a: StagePoint, b: StagePoint): number;
/**
 * The pixel cell nearest one endpoint of a segment, on each axis.
 *
 * A vertical segment from edge 0 to edge 5 covers rows 0–4: the start label is
 * row 0 and the end label is row 4. Selecting the other way around flips the
 * labels, never the count.
 * @param point - this endpoint (snapped edge coordinates).
 * @param other - the other endpoint.
 * @param image - the decoded image size.
 * @returns the 0-based pixel label for this endpoint.
 */
export declare function endpointPixel(point: EdgePoint, other: EdgePoint, image: ImageSize): PixelPoint;
/**
 * Format a zoom scale as the percentage the toolbar shows. Every interaction
 * step is quantized to 1% first (see {@link quantizeZoom}), so the display is
 * a whole number above 1%. Below 1% (only a very large document fitted down)
 * one decimal still has to exist, or the readout would collapse to 0%.
 * @param scale - CSS pixels per image pixel (1 = 100%).
 * @returns a compact percentage.
 */
export declare function formatZoom(scale: number): string;
/**
 * Snap a zoom scale to a whole percentage point (0.1% below 1%).
 * The fit scale is intentionally left exact; it is a one-shot framing, not a
 * step the reader takes.
 * @param scale - the raw scale produced by a wheel notch or a toolbar button.
 * @returns the quantized scale, inside the supported range.
 */
export declare function quantizeZoom(scale: number): number;
/** An axis-aligned bounding box in stage CSS pixels. */
export interface LabelRect {
    left: number;
    top: number;
    right: number;
    bottom: number;
    width: number;
    height: number;
    centerX: number;
    centerY: number;
}
/** One positioned measurement label in stage CSS pixels. */
export interface PlacedLabel extends LabelRect {
    text: string;
}
/** Screen-space layout for the three labels of one measurement. */
export interface MeasurementLabelLayout {
    result: PlacedLabel;
    start: PlacedLabel;
    end: PlacedLabel;
}
/** Tuning parameters for {@link layoutMeasurementLabels} (all in CSS px). */
export interface MeasurementLabelOptions {
    /** Radius of the endpoint handle dot (default 4 px = 8 px diameter). */
    handleRadius?: number;
    /** Half of the main line stroke width (default 1.5 px = 3 px stroke). */
    strokeHalfWidth?: number;
    /** Minimum clear air gap between a label box and the segment / ticks (default 8 px). */
    lineClearance?: number;
    /** Minimum clear air gap between an endpoint label and its endpoint dot (default 8 px). */
    endpointClearance?: number;
    /** Minimum gap between any two label boxes (default 6 px). */
    labelGap?: number;
    /** Half-length of the perpendicular calibration tick in CSS px (`0.5 * scale`, default 0). */
    tickHalfLength?: number;
    /** Font size of the length readout label (default 24 px). */
    resultFontSize?: number;
    /** Font size of the endpoint coordinate labels (default 20 px). */
    pointFontSize?: number;
}
/**
 * Estimate a label's rendered screen size (CSS px) for `tabular-nums` sans-serif
 * text. Slightly conservative so the actual glyph box stays inside the reserved
 * AABB across OS fonts.
 * @param text - label text.
 * @param fontSize - font size in CSS px.
 * @returns estimated `{ width, height }`.
 */
export declare function estimateLabelSize(text: string, fontSize: number): {
    width: number;
    height: number;
};
/** Whether two axis-aligned boxes overlap (or come closer than `gap`). */
export declare function rectsOverlap(a: LabelRect, b: LabelRect, gap?: number): boolean;
/**
 * Exact minimum Euclidean distance from an AABB to a line segment in stage
 * pixels (0 when the segment touches or intersects the rectangle).
 * @param rect - label bounding box.
 * @param a - segment start.
 * @param b - segment end.
 * @returns minimum distance in CSS px.
 */
export declare function distanceRectToSegment(rect: LabelRect, a: StagePoint, b: StagePoint): number;
/**
 * Place the three measurement labels (`result`, `start`, `end`) in stage
 * space with drag-order symmetry and AABB collision avoidance.
 *
 * The segment is first canonicalized (`p0` is the leftmost, or topmost on a
 * vertical line) so dragging A→B and B→A produce identical geometry with no
 * inward collisions. Candidate offsets along the canonical normal and outward
 * tangents are then scored and pushed out until every label clears the
 * segment (plus handle dots and ticks) and all three boxes are pairwise
 * disjoint.
 *
 * @param start - measured start point in stage CSS px.
 * @param end - measured end point in stage CSS px.
 * @param resultText - formatted length text (e.g. `"9.22 px"`).
 * @param startText - formatted start pixel text (e.g. `"(10,20)"`).
 * @param endText - formatted end pixel text (e.g. `"(19,22)"`).
 * @param options - optional clearance and typography overrides.
 * @returns positioned screen-space boxes for `result`, `start`, and `end`.
 */
export declare function layoutMeasurementLabels(start: StagePoint, end: StagePoint, resultText: string, startText: string, endText: string, options?: MeasurementLabelOptions): MeasurementLabelLayout;
