import { Button } from "@/components/ui/button"
import { useState, useRef, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "./ui/card";
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DeleteIcon } from "lucide-react";


interface ZoomDirectorSegment {
  motionDescription: string;
  dirStartTime: number;
  dirEndTime: number;
  targetZoomLevel: number;
  initialFocalPoint: { x: number; y: number };
  newFocalPoint: { x: number; y: number };
  startSegmentTime: number;
}

interface Props {
  zoomDirectorSegments: ZoomDirectorSegment[];
  onUpdate: (updatedSegments: ZoomDirectorSegment[]) => void;
  posX: number
  posY: number
  boxZ: number
  CurrT: number
  applyZDir: boolean
  setPosX: (x: number) => void
  setPosY: (x: number) => void
  setBoxZ: (x: number) => void
  setShowBZ: (x: boolean) => void
  setCurrT: (x: number) => void
  setApplyZDir: (x: boolean) => void
  previewMode: (x: boolean) => void
}

const ZoomSegmentEditor: React.FC<Props> = ({ zoomDirectorSegments, onUpdate, posX, posY, boxZ, setPosX, setPosY, setBoxZ, setShowBZ, setCurrT, setApplyZDir, CurrT, applyZDir, previewMode }) => {
  const [segments, setSegments] = useState(zoomDirectorSegments);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [oriZD, setOriZD] = useState<boolean>(false);
  const [editedSegment, setEditedSegment] = useState<ZoomDirectorSegment | null>(null);
  const segmentRefs = useRef<(HTMLLIElement | null)[]>([]); // Array of refs for each segment

  useEffect(() => {
    // Find the first segment that is active (green)
    const activeIndex = segments.findIndex(
      (segment) => CurrT > segment.dirStartTime && CurrT < segment.dirEndTime
    );

    // Scroll to the active segment if found
    if (activeIndex !== -1 && segmentRefs.current[activeIndex]) {
      segmentRefs.current[activeIndex].scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [CurrT, segments]); // Runs when CurrT changes

  useEffect(() => {
    if(editedSegment)
      handleSaveOnTheGo()
  }, [editedSegment])

  const handleEdit = (index: number) => {
    setEditingIndex(index);
    setCurrT(segments[index].dirStartTime)
    setPosX(segments[index].initialFocalPoint.x)
    setPosY(segments[index].initialFocalPoint.y)
    setBoxZ(segments[index].targetZoomLevel)
    setEditedSegment({ ...segments[index] });
    setOriZD(applyZDir)
    // setApplyZDir(false)
    previewMode(true)
    setShowBZ(true)

  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, key: keyof ZoomDirectorSegment) => {
    if (editedSegment) {
      setEditedSegment({ ...editedSegment, [key]: parseFloat(e.target.value) || e.target.value });
    }
    handleSaveOnTheGo()
  };

  const handleNestedChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    parentKey: keyof ZoomDirectorSegment,
    childKey: "x" | "y"
  ) => {
    if (editedSegment && typeof editedSegment[parentKey] === "object") {
      setEditedSegment({
        ...editedSegment,
        [parentKey]: {
          ...editedSegment[parentKey],
          [childKey]: parseFloat(e.target.value) || 0,
        },
      });
    }

  };

  const handleSavePosFromCanvas = (): ZoomDirectorSegment => {
    return {
      ...editedSegment!,
      initialFocalPoint: {
        ...editedSegment!.initialFocalPoint,
        x: posX || 0,
        y: posY || 0,
      },
    };
  };


  const handleSaveOnTheGo = () => {
    console.log(editedSegment)
    if (editedSegment !== null && editingIndex !== null) {
      const updatedSegments = [...segments];
      updatedSegments[editingIndex] = editedSegment;
      setSegments(updatedSegments);
      onUpdate(updatedSegments);
    }
  }


  const handleSave = () => {
    // const editedSegementCall = handleSavePosFromCanvas()
    console.log(editedSegment)
    if (editedSegment !== null && editingIndex !== null) {
      const updatedSegments = [...segments];
      updatedSegments[editingIndex] = editedSegment;
      setSegments(updatedSegments);
      onUpdate(updatedSegments);
      updatedSegments[editingIndex] = editedSegment!;
      setEditedSegment(null);
      setEditingIndex(null)
    }
    setShowBZ(false)
    // previewMode()
    // setApplyZDir(oriZD)

  };

  const handleDelete = (index: number) => {
    const updatedSegments = segments.filter((_, i) => i !== index);
    setSegments(updatedSegments);
    onUpdate(updatedSegments);
    if (editingIndex === index) {
      setEditedSegment(null);
      setEditingIndex(null);
      setShowBZ(false);
    }
  };
  return (
    <ul>
      {segments.map((segment, index) => (
        <li
          key={index}
          ref={(el) => {
            segmentRefs.current[index] = el;
          }}
          className={"border-b py-2"}
        >
          {editingIndex === index ? (
            <Card>
              <CardHeader>
                <CardTitle>#{index + 1} {segment.motionDescription}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid w-full items-center gap-4 text-sm">
                  {["motionDescription", "dirStartTime", "targetZoomLevel", "initialFocalPoint", ...(segment.motionDescription === "move" ? ["newFocalPoint"] : [])].map((key) => (
                    typeof segment[key as keyof ZoomDirectorSegment] === "object" ? (
                      <div key={key} className="flex flex-col space-y-1.5">
                        <Label className="flex items-center space-y-2">
                          {key} X :
                        </Label>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"

                            onClick={() => {
                              const input = document.getElementById(`input-${key}-x`) as HTMLInputElement;
                              if (input) {
                                input.stepDown();
                                input.dispatchEvent(new Event("change", { bubbles: true }));
                              }
                            }}
                          >
                            ⬅️ Left
                          </Button>
                          <Input
                            id={`input-${key}-x`}
                            type="number"
                            step={0.05}
                            defaultValue={key.includes("initial") ? posX : (editedSegment as any)?.[key]?.x || ""}
                            onChange={(e) => handleNestedChange(e, key as keyof ZoomDirectorSegment, "x")}
                            className="w-20 text-center"
                          />
                          <Button
                            variant="outline"

                            onClick={() => {
                              const input = document.getElementById(`input-${key}-x`) as HTMLInputElement;
                              if (input) {
                                input.stepUp();
                                input.dispatchEvent(new Event("change", { bubbles: true }));
                              }
                            }}
                          >
                            Right ➡️
                          </Button>
                        </div>

                        <Label className="flex items-center space-y-2">
                          {key} X : </Label>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"

                            onClick={() => {
                              const input = document.getElementById(`input-${key}-y`) as HTMLInputElement;
                              if (input) {
                                input.stepDown();
                                input.dispatchEvent(new Event("change", { bubbles: true }));
                              }
                            }}
                          >
                            ⬆️ Up
                          </Button>
                          <Input
                            id={`input-${key}-y`}
                            type="number"
                            step={0.05}
                            defaultValue={key.includes("initial") ? posX : (editedSegment as any)?.[key]?.y || ""}
                            onChange={(e) => handleNestedChange(e, key as keyof ZoomDirectorSegment, "y")}
                            className="w-20 text-center"
                          />
                          <Button
                            variant="outline"

                            onClick={() => {
                              const input = document.getElementById(`input-${key}-y`) as HTMLInputElement;
                              if (input) {
                                input.stepUp();
                                input.dispatchEvent(new Event("change", { bubbles: true }));
                              }
                            }}
                          >
                            Down ⬇️
                          </Button>
                        </div>

                      </div>
                    ) : (
                      <div key={key} >
                        <Label className="flex items-center space-y-2">
                          {key}:</Label>
                          <div className="flex items-center space-x-2">
                          {typeof (editedSegment as any)?.[key] === "number" ?(<Button
                            variant="outline"

                            onClick={() => {
                              const input = document.getElementById(`input-${key}`) as HTMLInputElement;
                              if (input) {
                                input.stepDown();
                                input.dispatchEvent(new Event("change", { bubbles: true }));
                              }
                            }}
                          >
                            - 🔎
                          </Button>):<span></span>}
                          <Input
                          id = {`input-${key}`}
                            type={typeof (editedSegment as any)?.[key] === "number" ? "number" : "text"}
                            step={0.05}
                            // disabled= {typeof (editedSegment as any)?.[key] !== "number"}
                            defaultValue={(editedSegment as any)?.[key] || ""}
                            onChange={(e) => handleChange(e, key as keyof ZoomDirectorSegment)}
                            className="border p-1 ml-2"
                          />
                          {typeof (editedSegment as any)?.[key] === "number" ?(<Button
                            variant="outline"

                            onClick={() => {
                              const input = document.getElementById(`input-${key}`) as HTMLInputElement;
                              if (input) {
                                input.stepUp();
                                input.dispatchEvent(new Event("change", { bubbles: true }));
                              }
                            }}
                          >
                            + 🔎
                          </Button>):<span></span>}
                          </div>
                        
                      </div>
                    )
                  ))}

                </div>
              </CardContent>
              <CardFooter className="w-full flex flex-col gap-2">
                <Button className="w-full" variant="secondary" onClick={handleSave} >
                  🎬 Save
                </Button>
              </CardFooter>
            </Card>

          ) : (
            <Card className={CurrT > segment.dirStartTime && CurrT < segment.dirEndTime ? "bg-green-100 w-100 p-0 " : "w-100 p-0"} >
              <CardHeader>
              <CardTitle>#{index + 1} {segment.motionDescription}</CardTitle>
              </CardHeader>
              <CardContent>
              <div className="flex flex-col w-full items-start text-xs">
                <div><strong>Start Time:</strong> {segment.dirStartTime.toFixed(2)}s</div>
                {/* <p><strong>End Time:</strong> {segment.dirEndTime}s</p> */}
                <div><strong>Zoom Level:</strong> {segment.targetZoomLevel}x</div>
                <div><strong>Initial Point:</strong> ({segment.initialFocalPoint.x.toFixed(2)}, {segment.initialFocalPoint.y.toFixed(2)})</div>
                {segment.motionDescription == "move" && (<div><strong>New Focal Point:</strong> ({segment.newFocalPoint.x.toFixed(2)}, {segment.newFocalPoint.y.toFixed(2)})</div>)}
                {/* <p><strong>Start Segment Time:</strong> {segment.startSegmentTime}s</p> */}
              </div>
              </CardContent>
              <CardFooter className="w-full flex justify-between">
              <Button className="" onClick={() => handleEdit(index)}>Edit</Button>
              <Button className="" variant="secondary" onClick={() => {

              if (window.confirm("Are you sure you want to delete this segment?")) {
                    handleDelete(index);}
                
                
                }}><DeleteIcon/></Button>
              </CardFooter>
            </Card>
          )}
        </li>
      ))}
    </ul>
  );
};

export default ZoomSegmentEditor;
