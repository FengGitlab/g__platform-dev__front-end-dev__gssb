import request from '@/utils/request'
import urls from '@/api/urls'

export function fileSelect(parent) {
  return request({
    url: urls.scheduler.common.fileSelect,
    method: 'get',
    params: {
      parent: parent
    }
  })
}