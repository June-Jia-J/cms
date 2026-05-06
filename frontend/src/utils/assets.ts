/**
 * 静态资源工具函数
 * 用于处理静态图片等资源的引入
 */

/**
 * 获取图片URL
 * @param name 图片文件名（包含扩展名）
 * @param folder 图片所在文件夹，默认为 'images'
 * @returns 图片的完整URL
 * 
 * @example
 * // 引入 src/assets/images/logo.png
 * const logoUrl = getImageUrl('logo.png')
 * 
 * // 引入 src/assets/icons/user.svg
 * const iconUrl = getImageUrl('user.svg', 'icons')
 */
export const getImageUrl = (name: string, folder: string = 'images'): string => {
    return new URL(`../assets/${folder}/${name}`, import.meta.url).href
}

/**
 * 批量获取图片URL
 * @param names 图片文件名数组
 * @param folder 图片所在文件夹，默认为 'images'
 * @returns 图片URL数组
 * 
 * @example
 * const urls = getBatchImageUrls(['bg1.jpg', 'bg2.jpg', 'bg3.jpg'])
 */
export const getBatchImageUrls = (names: string[], folder: string = 'images'): string[] => {
    return names.map(name => getImageUrl(name, folder))
}

/**
 * 获取默认头像
 * @returns 默认头像URL
 */
export const getDefaultAvatar = (): string => {
    return getImageUrl('default-avatar.png', 'images')
}

/**
 * 预加载图片
 * @param url 图片URL
 * @returns Promise，图片加载完成后resolve
 * 
 * @example
 * await preloadImage(getImageUrl('banner.jpg'))
 */
export const preloadImage = (url: string): Promise<void> => {
    return new Promise((resolve, reject) => {
        const img = new Image()
        img.onload = () => resolve()
        img.onerror = reject
        img.src = url
    })
}

/**
 * 批量预加载图片
 * @param urls 图片URL数组
 * @returns Promise，所有图片加载完成后resolve
 * 
 * @example
 * const urls = getBatchImageUrls(['img1.jpg', 'img2.jpg', 'img3.jpg'])
 * await preloadImages(urls)
 */
export const preloadImages = (urls: string[]): Promise<void[]> => {
    return Promise.all(urls.map(url => preloadImage(url)))
}
