declare module 'react' {
  interface FunctionComponent<P = {}> {
    (props: P): Exclude<ReactNode, undefined>;
  }
}
