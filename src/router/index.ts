import { createWebHistory, createRouter, type RouteRecordRaw } from 'vue-router'
const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/layout/Dashboard.vue'),
    redirect: '/dashboard',
    meta: {
      title: '首页',
      icon: 'HomeFilled',
      showInMenu: true,
    },
    children: [
      {
        path: 'dashboard',
        name: 'DashboardContent',
        component: () => import('@/layout/DashboardContent.vue'),
        meta: {
          title: '控制台',
          icon: 'icon-shujuweidu',
          showInMenu: true,
        },
      },
      {
        path: 'datamanage',
        name: 'DataManege',
        component: () => import('@/views/DataManege/DBManage/index.vue'),
        meta: {
          title: '数据库管理',
          icon: 'icon-database',
          showInMenu: true,
        },
      },
      {
        path: 'fileManage',
        name: 'FileManage',
        meta: { title: '文件管理', icon: 'icon-wenjian1', showInMenu: true, isLink: false },
        children: [
          {
            path: 'files',
            name: 'Files',
            component: () => import('@/views/DataManege/FileData/FileManage/FileManage.vue'),
            meta: {
              title: '文件',
              icon: 'icon-wenjian2',
              showInMenu: true,
            },
          },
          {
            path: 'documentfile',
            name: 'DocumentFile',
            component: () => import('@/views/DataManege/FileData/components/DocumentFile.vue'),
            meta: {
              title: '文档',
              icon: 'icon-wendang',
              showInMenu: true,
            },
            children: [
              {
                path: 'documentdetail',
                name: 'DocumentDetail',
                component: () => import('@/views/DataManege/FileData/components/DocumentDetail.vue'),
                meta: {
                  title: '文档详情',
                  icon: 'Document',
                  showInMenu: false,
                },
              },
            ],
          },
          {
            path: 'picturefile',
            name: 'PictureFile',
            component: () => import('@/views/DataManege/FileData/components/PictureFile.vue'),
            meta: {
              title: '图片',
              icon: 'icon-tupian',
              showInMenu: true,
            },
            children: [
              {
                path: 'picturedetail/:type',
                name: 'PictureDetail',
                component: () => import('@/views/DataManege/FileData/components/PictureDetail.vue'),
                meta: {
                  title: '图片详情',
                  icon: 'PictureFilled',
                  showInMenu: false,
                },
              },
            ],
          },
          {
            path: 'videofile',
            name: 'VideoFile',
            component: () => import('@/views/DataManege/FileData/components/VideoFile.vue'),
            meta: {
              title: '视频',
              icon: 'icon-shipin',
              showInMenu: true,
            },
          },
          {
            path: 'audiofile',
            name: 'AudioFile',
            component: () => import('@/views/DataManege/FileData/components/AudioFile.vue'),
            meta: {
              title: '音频',
              icon: 'icon-yinpin',
              showInMenu: true,
            },
          },
        ],
      },

      {
        path: 'ontology',
        name: 'Ontology',
        component: () => import('@/views/OntologyManage/index.vue'),
        meta: {
          title: '本体管理',
          icon: 'icon-lingyubenti',
          showInMenu: true,
          isLink: false,
        },
        children: [
          {
            path: 'candidateontology',
            name: 'CandidateOntology',
            component: () => import('@/views/OntologyManage/CandidateOntology/index.vue'),
            meta: {
              title: '候选本体',
              icon: 'icon-bentishu',
              showInMenu: true,
            },
            children: [
              {
                path: 'candidateontologydetail/:id',
                name: 'CandidateOntologydetail',
                component: () => import('@/views/OntologyManage/CandidateOntology/Detail.vue'),
                meta: {
                  title: '候选本体详情',
                  icon: 'Help',
                  showInMenu: false,
                },
              },
            ],
          },

          {
            path: 'coreontology',
            name: 'CoreOntology',
            component: () => import('@/views/OntologyManage/CoreOntology/index.vue'),
            meta: {
              title: '核心本体',
              icon: 'icon-bentishu',
              showInMenu: true,
            },
          },
        ],
      },
      {
        path: 'graphmanage',
        name: 'GraphManege',
        component: () => import('@/views/GraphManage/index.vue'),
        meta: {
          title: '图谱管理',
          icon: 'icon-tupu',
          showInMenu: true,
          isLink: false,
        },
        children: [
          {
            path: 'candidatekgextract',
            name: 'CandidateKGExtract',
            meta: {
              title: '抽取配置',
              icon: 'icon-tupuchouqu',
              showInMenu: true,
              isLink: false,
            },
            children: [
              {
                path: 'fileextractschema',
                name: 'FileExtractSchema',
                component: () => import('@/views/GraphManage/CandidateGraph/DocumentSchema.vue'),
                meta: {
                  title: 'Schema定义',
                  icon: 'icon-schema',
                  showInMenu: true,
                },
              },
              {
                path: 'fileextractprompt',
                name: 'FileExtractPrompt',
                component: () => import('@/views/GraphManage/CandidateGraph/DocumentPrompt.vue'),
                meta: {
                  title: '模板定义',
                  icon: 'icon-moban',
                  showInMenu: true,
                },
              },
            ],
          },
          {
            path: 'cdkg',
            name: 'CDKG',
            meta: {
              title: '候选图谱',
              icon: 'icon-qiyetupu',
              showInMenu: true,
              isLink: false,
            },
            children: [
              {
                path: 'dbKGExtract',
                name: 'DBKGExtract',
                component: () => import('@/views/GraphManage/CandidateGraph/DBKGExtract.vue'),
                meta: {
                  title: '数据库图谱抽取',
                  icon: 'icon-jurassic_data',
                  showInMenu: true,
                  isLink: false,
                },
              },
              {
                path: 'fileextractresult',
                name: 'FileExtractResult',
                component: () => import('@/views/GraphManage/CandidateGraph/TaskExtracted.vue'),
                meta: {
                  title: '文件图谱抽取',
                  icon: 'icon-wendang',
                  showInMenu: true,
                },
              },
              {
                path: 'graphExtractIframe',
                name: 'GraphDifyExtract',
                component: () => import('@/views/GraphApply/GraphExtractIframe.vue'),
                meta: {
                  title: 'dify图谱抽取',
                  icon: 'icon-tupuchouqu',
                  showInMenu: true,
                },
              },
              {
                path: 'fileFagmentExtract',
                name: 'FileFagmentExtract',
                component: () => import('@/views/GraphManage/CandidateGraph/FileFagmentExtract.vue'),
                meta: {
                  title: '文件片段抽取',
                  icon: 'icon-tupuchouqu',
                  showInMenu: true,
                },
              },
              {
                path: 'candidategraph',
                name: 'CandidateGraph',
                component: () => import('@/views/GraphManage/CandidateGraph/index.vue'),
                meta: {
                  title: '候选图谱列表',
                  icon: 'icon-tupuliebiao',
                  showInMenu: true,
                },
                children: [
                  {
                    path: 'candidategraphdetail/:id',
                    name: 'CandidateGraphDetail',
                    component: () => import('@/views/GraphManage/CandidateGraph/CandidateGraphDetail.vue'),
                    meta: {
                      title: '候选图谱详情',
                      icon: 'Menu',
                      showInMenu: false,
                    },
                  },
                ],
              },
              {
                path: 'fileextracttask',
                name: 'FileExtractTask',
                component: () => import('@/views/GraphManage/CandidateGraph/DocumentExtractTask.vue'),
                meta: {
                  title: '候选抽取任务',
                  icon: 'icon-renwu',
                  showInMenu: true,
                },
              },
              {
                path: 'graphquality',
                name: 'GraphQuality',
                component: () => import('@/views/GraphManage/CandidateGraph/CandidateGraphQuality.vue'),
                meta: {
                  title: '候选图谱质检',
                  icon: 'icon-guanxitu',
                  showInMenu: true,
                },
              },
              {
                path: 'graphblend',
                name: 'GraphBlend',
                component: () => import('@/views/GraphManage/CandidateGraph/CandidateGraphBlend.vue'),
                meta: {
                  title: '候选图谱融合',
                  icon: 'icon-guanxitu',
                  showInMenu: true,
                },
              },
            ],
          },

          {
            path: 'cokg',
            name: 'COKG',
            meta: {
              title: '核心图谱',
              icon: 'icon-tupuliebiao',
              showInMenu: true,
              isLink: false,
            },
            children: [
              {
                path: 'corekg',
                name: 'CoreKG',
                component: () => import('@/views/GraphManage/CoreGraph/CoreKG.vue'),
                meta: {
                  title: '核心图谱展示',
                  icon: 'icon-tupuliebiao',
                  showInMenu: true,
                },
              },

              {
                path: 'corekgblendNew',
                name: 'CoreKGBlendNew',
                component: () => import('@/views/GraphManage/CoreGraph/CoreKGBlendNew.vue'),
                meta: {
                  title: '核心图谱融合',
                  icon: 'icon-guanxitu',
                  showInMenu: true,
                },
              },
              {
                path: 'corekgfix',
                name: 'CoreKGFix',
                component: () => import('@/views/GraphManage/CoreGraph/CoreKGFix.vue'),
                meta: {
                  title: '核心图谱补全',
                  icon: 'icon-bushi',
                  showInMenu: true,
                },
                children: [
                  {
                    path: 'corekgmodmanage',
                    name: 'CoreKGModManage',
                    component: () => import('@/views/GraphManage/CoreGraph/modules/ModManage.vue'),
                    meta: {
                      title: '模型管理',
                      icon: 'Share',
                      showInMenu: false,
                    },
                  },
                ],
              },
              {
                path: 'corekgquality',
                name: 'CoreKGQuality',
                component: () => import('@/views/GraphManage/CoreGraph/CoreKGQualityNew.vue'),
                meta: {
                  title: '核心图谱质检',
                  icon: 'icon-jiedianjiankong',
                  showInMenu: true,
                },
              },

              {
                path: 'coreKgCache',
                name: 'CoreKgCache',
                component: () => import('@/views/GraphManage/CoreGraph/BlendCache.vue'),
                meta: {
                  title: '核心图谱缓存',
                  icon: 'icon-yunhuancun',
                  showInMenu: true,
                },
              },
              {
                path: 'corekgversion',
                name: 'CoreKgVersion',
                component: () => import('@/views/GraphManage/CoreGraph/CoreKgVersion.vue'),
                meta: {
                  title: '核心图谱版本',
                  icon: 'icon-banben',
                  showInMenu: true,
                },
              },
            ],
          },
        ],
      },
      {
        path: 'themegraph',
        name: 'ThemeGraph',
        component: () => import('@/views/GraphApply/index.vue'),
        meta: {
          title: '主题图谱',
          icon: 'icon-tupuyingyong222',
          showInMenu: true,
        },
        children: [
          {
            path: 'themegraphcreate',
            name: 'ThemeGraphCreate',
            component: () => import('@/views/GraphApply/ThemeGraph.vue'),
            meta: {
              title: '创建主题图谱',
              icon: '',
              showInMenu: false,
            },
          },
          {
            path: 'themegraphdetail/:name',
            name: 'ThemeGraphDetail',
            component: () => import('@/views/GraphApply/ThemeGraphDetail.vue'),
            meta: {
              title: '主题图谱详情',
              icon: '',
              showInMenu: false,
            },
          },
        ],
      },
      {
        path: 'graphapply',
        name: 'GraphApply',
        meta: {
          title: '图谱应用',
          icon: 'icon-tupuyingyong111',
          showInMenu: true,
          isLink: false,
        },
        children: [
          {
            path: 'themegraphquestioniframe',
            name: 'ThemeGraphQuestionIframe',
            component: () => import('@/views/GraphApply/ThemeGraphQuestionIframe.vue'),
            meta: {
              title: '主题图谱问答',
              icon: 'icon-zhutiwenda',
              showInMenu: true,
            },
          },

          {
            path: 'behaviorTree',
            name: 'BehaviorTree',
            component: () => import('@/views/GraphApply/BehaviorTree.vue'),
            meta: {
              title: '行为树',
              icon: 'icon-zhutiwenda',
              showInMenu: true,
            },
          },
          {
            path: 'themeKgOpenApi',
            name: 'ThemeKgOpenApi',
            component: () => import('@/views/GraphApply/ThemeGraphOpenApi.vue'),
            meta: {
              title: '主题图谱接口',
              icon: 'icon-openapi',
              showInMenu: true,
            },
          },
          {
            path: 'disposalStrategy',
            name: 'DisposalStrategy',
            meta: {
              title: '处置策略方案',
              icon: 'icon-tupuchouqu',
              showInMenu: true,
              isLink: false,
            },
            children: [
              {
                path: 'situationIntelligenceQA',
                name: 'SituationIntelligenceQA',
                component: () => import('@/views/GraphApply/SituationIntelligenceQA.vue'),
                meta: {
                  title: '态势情报问答',
                  icon: 'icon-zhutiwenda',
                  showInMenu: true,
                },
              },
              {
                path: 'disPosalPlanQA',
                name: 'DisPosalPlanQA',
                component: () => import('@/views/GraphApply/DisPosalPlanQA.vue'),
                meta: {
                  title: '处置方案问答',
                  icon: 'icon-zhutiwenda',
                  showInMenu: true,
                },
              },
            ],
          },
          {
            path: 'graphMap',
            name: 'GraphMap',
            component: () => import('@/views/GraphApply/GraphMap.vue'),
            meta: {
              title: '态势情报分析',
              icon: 'icon-gis',
              showInMenu: true,
            },
          },
          // {
          //   path: 'profile',
          //   name: 'Profile',
          //   redirect: 'equipmentProfile',
          //   meta: {
          //     title: '装备画像',
          //     icon: 'icon-feiji',
          //     showInMenu: true,
          //   },
          //   children: [
          //     {
          //       path: 'equipmentProfile',
          //       name: 'EquipmentProfile',
          //       component: () => import('@/views/GraphApply/EquipmentProfile.vue'),
          //       meta: {
          //         title: '装备画像总览',
          //         icon: 'icon-feiji',
          //         showInMenu: true,
          //       },
          //     },
          //     {
          //       path: 'equipmentProfileDetail',
          //       name: 'EquipmentProfileDetail',
          //       component: () => import('@/views/GraphApply/EquipmentProfileDetail.vue'),
          //       meta: {
          //         title: '战斗机画像',
          //         icon: 'icon-feiji',
          //         showInMenu: true,
          //       },
          //     },
          //     {
          //       path: 'equipmentProfileDetail1',
          //       name: 'EquipmentProfileDetail1',
          //       component: () => import('@/views/GraphApply/EquipmentProfileDetailWX.vue'),
          //       meta: {
          //         title: '卫星画像',
          //         icon: 'icon-weixing',
          //         showInMenu: true,
          //       },
          //     },
          //   ],
          // },
        ],
      },
      {
        path: 'llmmodelworkflow',
        name: 'LLMModelWorkFlow',
        component: () => import('@/views/LLMModelWorkFlow/index.vue'),
        meta: {
          title: 'Agent工作流',
          icon: 'icon-AIdamoxing',
          showInMenu: true,
        },
      },
      {
        path: 'processGraph',
        name: 'ProcessGraph',
        component: () => import('@/views/LLMModelWorkFlow/ProcessGraph.vue'),
        meta: {
          title: '图谱抽取工作流',
          icon: 'icon-AIdamoxing',
          showInMenu: true,
        },
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.VITE_BASE_ROUTER),
  routes: routes,
})

export default router
