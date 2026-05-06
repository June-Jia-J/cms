import request from '@/utils/request'

export function getRoles() {
    return request({
        url: '/roles/',
        method: 'get'
    })
}

export function createRole(data: any) {
    return request({
        url: '/roles/',
        method: 'post',
        data
    })
}

export function updateRole(id: number, data: any) {
    return request({
        url: `/roles/${id}`,
        method: 'put',
        data
    })
}

export function deleteRole(id: number) {
    return request({
        url: `/roles/${id}`,
        method: 'delete'
    })
}
