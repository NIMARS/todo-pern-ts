export {};

declare global {
  interface Window {
    bootstrap: {
      Modal: {
        new (element: Element, options?: any): any;
        getInstance(element: Element): any;
      };
    };
  }
}
