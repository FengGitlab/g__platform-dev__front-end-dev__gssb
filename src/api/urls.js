// const rootHttpUrl = "http://192.168.2.12:4021/";
const rootHttpUrl = "http://192.168.2.12:8060/";
// const rootHttpUrl = "http://172.10.13.5:8060/";

export default {
  scheduler: {
    produceServant: {
      rest: rootHttpUrl + "admin/produce-servant",
      page: rootHttpUrl + "admin/produce-servant/page",
      comment: rootHttpUrl + "admin/produce-servant/comment",
      disable: rootHttpUrl + "admin/produce-servant/disable",
    },
    produceGroup: {
      rest: rootHttpUrl + "admin/produce-group",
      page: rootHttpUrl + "admin/produce-group/page",
      disable: rootHttpUrl + "admin/produce-group/disable",
      options: rootHttpUrl + "admin/produce-group/options",
      autoProduce: rootHttpUrl + "admin/produce-group/auto-produce",
    },
    produceCommander: {
      rest: rootHttpUrl + "admin/produce-commander",
      page: rootHttpUrl + "admin/produce-commander/page",
      options: rootHttpUrl + "admin/produce-commander/options",
    },
    produceProcess: {
      rest: rootHttpUrl + "admin/produce-process",
      page: rootHttpUrl + "admin/produce-process/page",
      options: rootHttpUrl + "admin/produce-process/options",
    },
    produceConfig: {
      singleton: rootHttpUrl + "admin/produce-config/singleton"
    },
    common: {
      fileSelect: rootHttpUrl + "admin/common/file-select"
    },
    
  }
}