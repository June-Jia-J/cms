export const getAssetsUrl = (name: string) => {
    return new URL(`../assets/${name}`, import.meta.url).href
}
