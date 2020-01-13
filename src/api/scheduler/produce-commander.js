import request from '@/utils/request'
import urls from '@/api/urls'

export function getPage(params) {
  return request({
    url: urls.scheduler.produceCommander.page,
    method: 'get',
    params
  })
}

export function getOptions() {
  return request({
    url: urls.scheduler.produceCommander.options,
    method: 'get'
  })
}

export function save(params) {
  return request({
    url: urls.scheduler.produceCommander.rest,
    method: 'post',
    params
  })
}

export function disableOne(id, disabled) {
  return request({
    url: urls.scheduler.produceCommander.disable,
    method: 'post',
    params: {
      id: id,
      disabled: disabled
    }
  })
}

export function autoProduceOne(id, isAutoProduce) {
  return request({
    url: urls.scheduler.produceCommander.autoProduce,
    method: 'get',
    params: {
      id: id,
      isAutoProduce: isAutoProduce
    }
  })
}

export function deleteSome(ids) {
  return request({
    url: urls.scheduler.produceCommander.rest,
    method: 'delete',
    params: {
      ids: ids
    }
  })
}

