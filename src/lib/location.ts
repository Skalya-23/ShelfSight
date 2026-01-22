type Box = { x: number; y: number; width: number; height: number; confidence?: number };

export function describeLocation(box: Box, imgW: number, imgH: number) {
  const cx = box.x; // center x in pixels
  const cy = box.y; // center y in pixels

  const xNorm = cx / imgW; // 0..1
  const yNorm = cy / imgH; // 0..1

  const horiz =
    xNorm < 0.33 ? "left" : xNorm < 0.66 ? "center" : "right";
  const vert =
    yNorm < 0.33 ? "top" : yNorm < 0.66 ? "middle" : "bottom";

  // “Shelf” estimate: 3 bands
  const shelf =
    yNorm < 0.33 ? "top shelf area" : yNorm < 0.66 ? "middle shelf area" : "bottom shelf area";

  // How big it is (rough “near/far”)
  const area = (box.width * box.height) / (imgW * imgH); // fraction of image
  const distanceHint =
    area > 0.08 ? "very close" : area > 0.03 ? "close" : area > 0.01 ? "a bit far" : "far";

  return {
    horiz,
    vert,
    shelf,
    distanceHint,
    phrase: `${vert} ${horiz}, ${shelf}`,
  };
}
