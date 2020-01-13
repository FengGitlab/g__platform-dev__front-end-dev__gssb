import request from '@/utils/request'
import urls from '@/api/urls'

export function getIsSingleton() {
  return request({
    url: urls.scheduler.produceConfig.singleton,
    method: 'get'
  })
}

export function setIsSingleton(isSingleton) {
  return request({
    url: urls.scheduler.produceConfig.singleton,
    method: 'get',
    params: {
      isSingleton: isSingleton
    }
  })
}