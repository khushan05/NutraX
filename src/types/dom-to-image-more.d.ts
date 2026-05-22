declare module 'dom-to-image-more' {
  export interface Options {
    scale?: number
    quality?: number
    bgcolor?: string | null
    style?: Record<string, string>
    width?: number
    height?: number
    filter?: (node: Node) => boolean
  }
  const domtoimage: {
    toPng: (node: HTMLElement, options?: Options) => Promise<string>
    toBlob: (node: HTMLElement, options?: Options) => Promise<Blob>
    toJpeg: (node: HTMLElement, options?: Options) => Promise<string>
  }
  export default domtoimage
}
