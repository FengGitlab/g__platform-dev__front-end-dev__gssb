import request from '@/utils/request'
import urls from '@/api/urls'

export function getPage(params) {
  return request({
    url: urls.scheduler.produceProcess.page,
    method: 'get',
    params
  })
}

export function getOptions() {
  return request({
    url: urls.scheduler.produceProcess.options,
    method: 'get'
  })
}

export function save(params) {
  return request({
    url: urls.scheduler.produceProcess.rest,
    method: 'post',
    params
  })
}

export function deleteSome(ids) {
  return request({
    url: urls.scheduler.produceProcess.rest,
    method: 'delete',
    params: {
      ids: ids
    }
  })
}

