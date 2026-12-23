declare const __GREETING_TITLE__: string
declare const __GREETING_MESSAGE__: string
declare const __GREETING_SIGNATURE__: string

declare module '*.css' {
  const classes: { [key: string]: string }
  export default classes
}

declare module '*.png' {
  const imageUrl: string
  export default imageUrl
}

declare module '*.webp' {
  const imageUrl: string
  export default imageUrl
}
