import request from '@/utils/request'

export function getUsers(params?: any) {
    return request({
        url: '/users/', // matches backend/app/api/v1/users.py endpoint
        method: 'get',
        params
    })
}

export function createUser(data: any) {
    return request({
        url: '/users/',
        method: 'post',
        data
    })
}

export function updateUser(id: number, data: any) {
    return request({
        url: `/users/${id}`,
        method: 'put',
        data
    })
}

export function deleteUser(id: number) {
    return request({
        url: `/users/${id}`,
        method: 'delete'
    })
}
