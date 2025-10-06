export type Tool = 'pen' | 'eraser' | 'rectangle' | 'circle' | 'line' | 'fill' | 'text' | 'move' | 'select';

export interface CanvasObject {
  id: string;
  type: 'path' | 'rectangle' | 'circle' | 'line' | 'image' | 'text';
  color: string;
  lineWidth: number;
  selected?: boolean;
}

export interface PathObject extends CanvasObject {
  type: 'path';
  points: { x: number; y: number }[];
  isEraser?: boolean;
}

export interface RectangleObject extends CanvasObject {
  type: 'rectangle';
  x: number;
  y: number;
  width: number;
  height: number;
  filled?: boolean;
}

export interface CircleObject extends CanvasObject {
  type: 'circle';
  x: number;
  y: number;
  radius: number;
  filled?: boolean;
}

export interface LineObject extends CanvasObject {
  type: 'line';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface ImageObject extends CanvasObject {
  type: 'image';
  x: number;
  y: number;
  width: number;
  height: number;
  src: string;
  imageElement?: HTMLImageElement;
}

export interface TextObject extends CanvasObject {
  type: 'text';
  x: number;
  y: number;
  text: string;
  fontSize: number;
}

export type AnyCanvasObject = PathObject | RectangleObject | CircleObject | LineObject | ImageObject | TextObject;

export interface CanvasPage {
  pageNumber: number;
  pageName: string;
  objects: AnyCanvasObject[];
}
