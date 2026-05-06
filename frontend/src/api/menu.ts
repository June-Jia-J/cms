import request from '@/utils/request'

export function getMenus() {
    return request({
        url: '/menus/',
        method: 'get'
    })
}

export function createMenu(data: any) {
    return request({
        url: '/menus/',
        method: 'post',
        data
    })
}

export function updateMenu(id: number, data: any) {
    return request({
        url: `/menus/${id}`,
        method: 'put',
        data
    })
}

export function deleteMenu(id: number) {
    return request({
        url: `/menus/${id}`,
        method: 'delete'
    })
}
