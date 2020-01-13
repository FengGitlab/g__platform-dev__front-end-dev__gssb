import request from '@/utils/request'
import urls from '@/api/urls'

export function getPage(params) {
  return request({
    url: urls.scheduler.produceServant.page,
    method: 'get',
    params
  })
}

export function changeComment(id, comment) {
  return request({
    url: urls.scheduler.produceServant.comment,
    method: 'post',
    params: {
      id: id,
      comment: comment
    }
  })
}

export function disableOne(id, disabled) {
  return request({
    url: urls.scheduler.produceServant.disable,
    method: 'post',
    params: {
      id: id,
      disabled: disabled
    }
  })
}

export function deleteSome(ids) {
  return request({
    url: urls.scheduler.produceServant.rest,
    method: 'delete',
    params: {
      ids: ids
    }
  })
}

