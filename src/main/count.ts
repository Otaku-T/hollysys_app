import { join } from 'path'
import * as fs from 'fs'

// 将EXCEL输入框的输入id字符串转换为二维数组，用于典型回路
export function unflattenInputidx(
  flattenedInputidxContent: (string | null | undefined)[]
): string[][] {
  if (!Array.isArray(flattenedInputidxContent)) {
    return [] // 防止非数组输入
  }
  return flattenedInputidxContent.map((str) => {
    if (typeof str !== 'string') {
      return [''] // 处理非字符串值
    }
    return str.split(',').map((item) => item.trim())
  })
}

//* 转置二维数组（行列互换）* @param matrix 输入的二维数组* @returns 转置后的新二维数组
export function transpose(data: string[][]): string[][] {
  if (data.length === 0) return []
  const transposed: string[][] = []
  for (let i = 0; i < data[0].length; i++) {
    transposed[i] = []
    for (let j = 0; j < data.length; j++) {
      transposed[i][j] = data[j][i]
    }
  }
  return transposed
}

//* 将二维数组根据第一列的值进行分组，形成三维数组* @param data 二维数组* @returns 三维数组，每个子数组包含具有相同第一列值的行
export function groupByFirstColumn(data: string[][]): string[][][] {
  // 按原始数据中第一列值的出现顺序返回分组
  const result: string[][][] = []
  const page: string[] = []
  for (let i = 1; i < data.length; i++) {
    if (data[i].length < 5) continue // 跳过空行
    const index = page.indexOf(data[i][0])
    if (index === -1) {
      page.push(data[i][0])
    }
  }
  // console.log(page)
  for (let i = 0; i < page.length; i++) {
    result.push([])
    for (let j = 1; j < data.length; j++) {
      if (data[j].length < 5) continue // 跳过空行
      if (data[j][0] === page[i]) {
        result[i].push(data[j])
      }
    }
  }
  // console.log(result)
  return result
}

//* 合并二维数组中第一列相同的行，特别合并第二列* @param data 二维字符串数组* @returns 合并后的新二维数组
export function mergeRowsByFirst(data: string[][]): string[][] {
  const resultMap = new Map<string, { secondColumnValues: string[]; otherColumns: string[] }>()
  for (const row of data) {
    if (row.length === 0) continue
    const key = row[0]
    const secondColumn = row.length > 1 ? row[1] : ''
    const otherColumns = row.length > 2 ? row.slice(2) : []
    if (!resultMap.has(key)) {
      resultMap.set(key, {
        secondColumnValues: [],
        otherColumns: otherColumns
      })
    }
    const entry = resultMap.get(key)!
    if (secondColumn !== '') {
      entry.secondColumnValues.push(secondColumn)
    }
  }
  // 生成结果数组
  return Array.from(resultMap, ([key, entry]) => {
    return [key, entry.secondColumnValues.join(','), ...entry.otherColumns]
  })
}
//将表格数据转换为json格式数据
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function hmiLSjson(data: string[][]): any {
  // 获取文件路径
  const hmiFilePath = join(__dirname, '../../resources', 'LS001.mgp7')
  // 动态读取文件内容
  const hmiFileContent = fs.readFileSync(hmiFilePath, 'utf8')
  // 2. 解析外层JSON结构
  const HmiJson = JSON.parse(hmiFileContent)
  const emptyElements: typeof HmiJson.document.elements = []
  for (let i = 0; i < data.length; i++) {
    // console.log(data[i])
    //确保不是空行
    if (data[i].length > 5) {
      //输入符号0为正常值
      if (String(data[i][1]) === '0') {
        //模拟量输入
        if (data[i][2].length > 5) {
          // console.log('0AV')
          const safeReplacedJson = JSON.parse(JSON.stringify(HmiJson.document.elements[i + 32]))
          //修改属性2，模拟量
          safeReplacedJson.symbolInfo[1].propertyDefault = data[i][2]
          safeReplacedJson.symbolInfo[1].propertyDefaultIndex = data[i][2]
          safeReplacedJson.subItem[6].DynaArray[0].Pars[0].TagName = data[i][2]
          //修改属性3，数字量
          safeReplacedJson.symbolInfo[2].propertyDefault = data[i][3]
          safeReplacedJson.symbolInfo[2].propertyDefaultIndex = data[i][3]
          safeReplacedJson.subItem[7].DynaArray[0].Conditions[0].LeftValue = data[i][3]
          safeReplacedJson.subItem[7].DynaArray[1].Conditions[0].LeftValue = data[i][3]
          //修改属性4，位号
          safeReplacedJson.symbolInfo[3].propertyDefault = data[i][4]
          safeReplacedJson.symbolInfo[3].propertyDefaultIndex = data[i][4]
          safeReplacedJson.subItem[3].text = Buffer.from(data[i][4], 'utf8').toString('base64')
          //修改属性5，描述1
          safeReplacedJson.symbolInfo[4].propertyDefault = data[i][5]
          safeReplacedJson.symbolInfo[4].propertyDefaultIndex = data[i][5]
          safeReplacedJson.subItem[1].text = Buffer.from(data[i][5], 'utf8').toString('base64')
          //修改属性6，描述2
          safeReplacedJson.symbolInfo[5].propertyDefault = data[i][6]
          safeReplacedJson.symbolInfo[5].propertyDefaultIndex = data[i][6]
          safeReplacedJson.subItem[2].text = Buffer.from(data[i][6], 'utf8').toString('base64')
          // safeReplacedJson.symbolInfo[]
          emptyElements.push(safeReplacedJson)
        } else {
          // console.log('0DV')
          //数字量输入
          const safeReplacedJson = JSON.parse(JSON.stringify(HmiJson.document.elements[i + 48]))
          //修改属性2，数字量
          safeReplacedJson.symbolInfo[1].propertyDefault = data[i][3]
          safeReplacedJson.symbolInfo[1].propertyDefaultIndex = data[i][3]
          safeReplacedJson.subItem[5].DynaArray[0].Conditions[0].LeftValue = data[i][3]
          safeReplacedJson.subItem[5].DynaArray[1].Conditions[0].LeftValue = data[i][3]
          //修改属性3，位号
          safeReplacedJson.symbolInfo[2].propertyDefault = data[i][4]
          safeReplacedJson.symbolInfo[2].propertyDefaultIndex = data[i][4]
          safeReplacedJson.subItem[2].text = Buffer.from(data[i][4], 'utf8').toString('base64')
          //修改属性4，描述1
          safeReplacedJson.symbolInfo[3].propertyDefault = data[i][5]
          safeReplacedJson.symbolInfo[3].propertyDefaultIndex = data[i][5]
          safeReplacedJson.subItem[1].text = Buffer.from(data[i][5], 'utf8').toString('base64')
          emptyElements.push(safeReplacedJson)
        }
      } else {
        //输入符号1为正常值
        //模拟量输入
        if (data[i][2].length > 5) {
          // console.log('1AV')
          const safeReplacedJson = JSON.parse(JSON.stringify(HmiJson.document.elements[i + 64]))
          //修改属性2，模拟量
          safeReplacedJson.symbolInfo[1].propertyDefault = data[i][2]
          safeReplacedJson.symbolInfo[1].propertyDefaultIndex = data[i][2]
          safeReplacedJson.subItem[6].DynaArray[0].Pars[0].TagName = data[i][2]
          //修改属性3，数字量
          safeReplacedJson.symbolInfo[2].propertyDefault = data[i][3]
          safeReplacedJson.symbolInfo[2].propertyDefaultIndex = data[i][3]
          safeReplacedJson.subItem[7].DynaArray[0].Conditions[0].LeftValue = data[i][3]
          safeReplacedJson.subItem[7].DynaArray[1].Conditions[0].LeftValue = data[i][3]
          //修改属性4，位号
          safeReplacedJson.symbolInfo[3].propertyDefault = data[i][4]
          safeReplacedJson.symbolInfo[3].propertyDefaultIndex = data[i][4]
          safeReplacedJson.subItem[3].text = Buffer.from(data[i][4], 'utf8').toString('base64')
          //修改属性5，描述1
          safeReplacedJson.symbolInfo[4].propertyDefault = data[i][5]
          safeReplacedJson.symbolInfo[4].propertyDefaultIndex = data[i][5]
          safeReplacedJson.subItem[1].text = Buffer.from(data[i][5], 'utf8').toString('base64')
          //修改属性6，描述2
          safeReplacedJson.symbolInfo[5].propertyDefault = data[i][6]
          safeReplacedJson.symbolInfo[5].propertyDefaultIndex = data[i][6]
          safeReplacedJson.subItem[2].text = Buffer.from(data[i][6], 'utf8').toString('base64')
          // safeReplacedJson.symbolInfo[]
          emptyElements.push(safeReplacedJson)
        } else {
          // console.log('1DV')
          //数字量输入
          const safeReplacedJson = JSON.parse(JSON.stringify(HmiJson.document.elements[i + 80]))
          //修改属性2，数字量
          safeReplacedJson.symbolInfo[1].propertyDefault = data[i][3]
          safeReplacedJson.symbolInfo[1].propertyDefaultIndex = data[i][3]
          safeReplacedJson.subItem[5].DynaArray[0].Conditions[0].LeftValue = data[i][3]
          safeReplacedJson.subItem[5].DynaArray[1].Conditions[0].LeftValue = data[i][3]
          //修改属性3，位号
          safeReplacedJson.symbolInfo[2].propertyDefault = data[i][4]
          safeReplacedJson.symbolInfo[2].propertyDefaultIndex = data[i][4]
          safeReplacedJson.subItem[2].text = Buffer.from(data[i][4], 'utf8').toString('base64')
          //修改属性4，描述1
          safeReplacedJson.symbolInfo[3].propertyDefault = data[i][5]
          safeReplacedJson.symbolInfo[3].propertyDefaultIndex = data[i][5]
          safeReplacedJson.subItem[1].text = Buffer.from(data[i][5], 'utf8').toString('base64')
          emptyElements.push(safeReplacedJson)
        }
      }
      //联锁投切符号
      if (data[i][7].length > 5) {
        // console.log('SW')
        //修改属性2，数字量
        // 1. 将对象序列化为JSON字符串
        const elementStr = JSON.stringify(HmiJson.document.elements[i + 96])
        // 2. 安全替换（处理特殊字符）
        const escapedValue = JSON.stringify(data[i][7]).slice(1, -1) // 转义特殊字符
        const replacedStr = elementStr.replace(/SW001/g, escapedValue)
        // 3. 解析回对象（保留原始结构）
        const safeReplacedJson = JSON.parse(replacedStr)
        emptyElements.push(safeReplacedJson)
        // console.log(safeReplacedJson)
      }
      //联锁输出符号
      if (data[i][9].length > 5) {
        //输出符号0为正常值
        if (String(data[i][12]) === '0') {
          // console.log('0OUT')
          const safeReplacedJson = JSON.parse(JSON.stringify(HmiJson.document.elements[i]))
          //修改属性2，数字量
          safeReplacedJson.symbolInfo[1].propertyDefault = data[i][9]
          safeReplacedJson.symbolInfo[1].propertyDefaultIndex = data[i][9]
          safeReplacedJson.subItem[5].DynaArray[0].Conditions[0].LeftValue = data[i][9]
          safeReplacedJson.subItem[5].DynaArray[1].Conditions[0].LeftValue = data[i][9]
          //修改属性3，位号
          safeReplacedJson.symbolInfo[2].propertyDefault = data[i][10]
          safeReplacedJson.symbolInfo[2].propertyDefaultIndex = data[i][10]
          safeReplacedJson.subItem[4].text = Buffer.from(data[i][10], 'utf8').toString('base64')
          //修改属性4，描述1
          safeReplacedJson.symbolInfo[3].propertyDefault = data[i][11]
          safeReplacedJson.symbolInfo[3].propertyDefaultIndex = data[i][11]
          safeReplacedJson.subItem[1].text = Buffer.from(data[i][11], 'utf8').toString('base64')
          emptyElements.push(safeReplacedJson)
        } else {
          // console.log('1OUT')
          //输出符号1为正常值
          const safeReplacedJson = JSON.parse(JSON.stringify(HmiJson.document.elements[i + 16]))
          //修改属性2，模拟量
          safeReplacedJson.symbolInfo[1].propertyDefault = data[i][9]
          safeReplacedJson.symbolInfo[1].propertyDefaultIndex = data[i][9]
          safeReplacedJson.subItem[5].DynaArray[0].Conditions[0].LeftValue = data[i][9]
          safeReplacedJson.subItem[5].DynaArray[1].Conditions[0].LeftValue = data[i][9]
          //修改属性3，位号
          safeReplacedJson.symbolInfo[2].propertyDefault = data[i][10]
          safeReplacedJson.symbolInfo[2].propertyDefaultIndex = data[i][10]
          safeReplacedJson.subItem[4].text = Buffer.from(data[i][10], 'utf8').toString('base64')
          //修改属性4，描述1
          safeReplacedJson.symbolInfo[3].propertyDefault = data[i][11]
          safeReplacedJson.symbolInfo[3].propertyDefaultIndex = data[i][11]
          safeReplacedJson.subItem[1].text = Buffer.from(data[i][11], 'utf8').toString('base64')
          emptyElements.push(safeReplacedJson)
        }
      }
    }
  }
  // console.log(emptyElements)
  return emptyElements
}
//将表格数据转换为json格式数据
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function hmiSKjson(data: string[][]): any {
  if (data.length <= 3) {
    return []
  }
  // 获取文件路径
  const hmiFilePath = join(__dirname, '../../resources', 'SK001.mgp7')
  // 动态读取文件内容
  const hmiFileContent = fs.readFileSync(hmiFilePath, 'utf8')
  // 2. 解析外层JSON结构
  const HmiJson = JSON.parse(hmiFileContent)
  const emptyElements: typeof HmiJson.document.elements = []
  //定义步描述所在列的索引
  let DS_index = data[1].length - 1
  // ************************添加阀门或电机位号文本********************************
  for (let j = 2; j < data[1].length; j++) {
    if (data[1][j] === '步描述') {
      DS_index = j
      continue
    }
    // console.log(data[1][j])
    const safeReplacedJson = JSON.parse(JSON.stringify(HmiJson.document.elements[1]))
    //修改文本
    safeReplacedJson.text = Buffer.from(data[1][j], 'utf8').toString('base64')
    //修改位置
    for (let k = 0; k < safeReplacedJson.localRect.length; k++) {
      safeReplacedJson.localRect[k].y = HmiJson.document.elements[1].localRect[k].y + 40 * (j - 2)
    }
    safeReplacedJson.rotationPos.y = HmiJson.document.elements[1].rotationPos.y + 40 * (j - 2)
    emptyElements.push(safeReplacedJson)
  }
  // ************************添加步符号********************************
  for (let i = 2; i < data.length; i++) {
    const safeReplacedJson = JSON.parse(JSON.stringify(HmiJson.document.elements[0]))
    //修改属性2，步点名
    safeReplacedJson.symbolInfo[1].propertyDefault = data[1][0]
    safeReplacedJson.symbolInfo[1].propertyDefaultIndex = data[1][0]
    safeReplacedJson.subItem[0].DynaArray[0].Conditions[0].LeftValue = data[1][0]
    safeReplacedJson.subItem[0].DynaArray[0].Conditions[0].RightValue =
      Number(data[i][0].slice(1)) === -1 ? 1 : Number(data[i][0].slice(1))
    safeReplacedJson.subItem[0].DynaArray[1].Conditions[0].LeftValue = data[1][0]
    //修改属性3，步号
    safeReplacedJson.symbolInfo[2].propertyDefault = data[i][0]
    safeReplacedJson.symbolInfo[2].propertyDefaultIndex = data[i][0]
    safeReplacedJson.subItem[1].text = Buffer.from(data[i][0], 'utf8').toString('base64')
    //修改属性4，步描述i
    safeReplacedJson.symbolInfo[3].propertyDefault = data[i][DS_index]
    safeReplacedJson.symbolInfo[3].propertyDefaultIndex = data[i][DS_index]
    safeReplacedJson.subItem[1].DynaArray[0].Pars[1].ShowText = data[i][DS_index]
    //修改位置
    for (let k = 0; k < safeReplacedJson.localRect.length; k++) {
      safeReplacedJson.localRect[k].x = HmiJson.document.elements[0].localRect[k].x + 50 * (i - 2)
    }
    safeReplacedJson.rotationPos.x = HmiJson.document.elements[0].rotationPos.x + 50 * (i - 2)
    for (let k = 0; k < safeReplacedJson.subItem[0].localRect.length; k++) {
      safeReplacedJson.subItem[0].localRect[k].x =
        HmiJson.document.elements[0].subItem[0].localRect[k].x + 50 * (i - 2)
    }
    safeReplacedJson.subItem[0].rotationPos.x =
      HmiJson.document.elements[0].subItem[0].rotationPos.x + 50 * (i - 2)
    for (let k = 0; k < safeReplacedJson.subItem[1].localRect.length; k++) {
      safeReplacedJson.subItem[1].localRect[k].x =
        HmiJson.document.elements[0].subItem[1].localRect[k].x + 50 * (i - 2)
    }
    safeReplacedJson.subItem[1].rotationPos.x =
      HmiJson.document.elements[0].subItem[1].rotationPos.x + 50 * (i - 2)
    emptyElements.push(safeReplacedJson)
  }
  // ************************添加步计时********************************
  for (let i = 3; i < data.length; i++) {
    const safeReplacedJson = JSON.parse(JSON.stringify(HmiJson.document.elements[4]))
    //修改属性2，时间点名
    safeReplacedJson.symbolInfo[1].propertyDefault = data[1][1]
    safeReplacedJson.symbolInfo[1].propertyDefaultIndex = data[1][1]
    safeReplacedJson.subItem[0].DynaArray[0].Pars[0].TagName = data[1][1]
    //修改属性3，步点名
    safeReplacedJson.symbolInfo[2].propertyDefault = data[1][0]
    safeReplacedJson.symbolInfo[2].propertyDefaultIndex = data[1][0]
    safeReplacedJson.subItem[0].DynaArray[1].Conditions[0].LeftValue = data[1][0]
    safeReplacedJson.subItem[0].DynaArray[1].Conditions[0].RightValue = Number(data[i][0].slice(1))
    //修改属性4，显示上限
    safeReplacedJson.symbolInfo[3].propertyDefault = data[i][1]
    safeReplacedJson.symbolInfo[3].propertyDefaultIndex = data[i][1]
    safeReplacedJson.subItem[0].DynaArray[0].Pars[4].MU = data[i][1]
    //修改位置
    for (let k = 0; k < safeReplacedJson.localRect.length; k++) {
      safeReplacedJson.localRect[k].x = HmiJson.document.elements[4].localRect[k].x + 50 * (i - 2)
    }
    safeReplacedJson.localRect[2].y = safeReplacedJson.localRect[0].y + (DS_index - 2) * 40
    safeReplacedJson.localRect[3].y = safeReplacedJson.localRect[0].y + (DS_index - 2) * 40
    safeReplacedJson.rotationPos.x = HmiJson.document.elements[4].rotationPos.x + 50 * (i - 2)
    safeReplacedJson.rotationPos.y =
      safeReplacedJson.localRect[1].y +
      (safeReplacedJson.localRect[2].y - safeReplacedJson.localRect[1].y) / 2
    for (let k = 0; k < safeReplacedJson.subItem[0].localRect.length; k++) {
      safeReplacedJson.subItem[0].localRect[k] = safeReplacedJson.localRect[k]
    }
    safeReplacedJson.subItem[0].rotationPos = safeReplacedJson.rotationPos
    emptyElements.push(safeReplacedJson)
  }
  // ************************添加开关状态********************************
  // 从第二行第二列开始扫描
  for (let i = 2; i < data.length; i++) {
    for (let j = 2; j < DS_index; j++) {
      // console.log(data[i][j])
      // 判断当前单元格是否为"开"
      if (data[i][j] === '开') {
        const safeReplacedJson = JSON.parse(JSON.stringify(HmiJson.document.elements[2]))
        //修改属性2，阀门名
        safeReplacedJson.symbolInfo[1].propertyDefault = data[1][j]
        safeReplacedJson.symbolInfo[1].propertyDefaultIndex = data[1][j]
        safeReplacedJson.subItem[1].DynaArray[1].Conditions[0].LeftValue = data[1][j]
        safeReplacedJson.subItem[1].DynaArray[1].Conditions[1].LeftValue = data[1][j]
        safeReplacedJson.subItem[2].DynaArray[1].Conditions[0].LeftValue = data[1][j]
        safeReplacedJson.subItem[2].DynaArray[1].Conditions[1].LeftValue = data[1][j]
        //修改属性3，步点名
        safeReplacedJson.symbolInfo[2].propertyDefault = data[1][0]
        safeReplacedJson.symbolInfo[2].propertyDefaultIndex = data[1][0]
        safeReplacedJson.subItem[1].DynaArray[0].Conditions[0].LeftValue = data[1][0]
        safeReplacedJson.subItem[1].DynaArray[0].Conditions[0].RightValue = Number(
          data[i][0].slice(1)
        )
        safeReplacedJson.subItem[2].DynaArray[0].Conditions[0].LeftValue = data[1][0]
        safeReplacedJson.subItem[2].DynaArray[0].Conditions[0].RightValue = Number(
          data[i][0].slice(1)
        )
        //修改属性4，步号 无关联属性
        safeReplacedJson.symbolInfo[3].propertyDefault = Number(data[i][0].slice(1))
        safeReplacedJson.symbolInfo[3].propertyDefaultIndex = Number(data[i][0].slice(1))
        //修改组合位置
        for (let k = 0; k < safeReplacedJson.localRect.length; k++) {
          safeReplacedJson.localRect[k].x =
            HmiJson.document.elements[2].localRect[k].x + 50 * (i - 2)
          safeReplacedJson.localRect[k].y =
            HmiJson.document.elements[2].localRect[k].y + 40 * (j - 2)
        }
        safeReplacedJson.rotationPos.x = HmiJson.document.elements[2].rotationPos.x + 50 * (i - 2)
        safeReplacedJson.rotationPos.y = HmiJson.document.elements[2].rotationPos.y + 40 * (j - 2)
        //修改矩形位置
        for (let k = 0; k < safeReplacedJson.subItem[0].localRect.length; k++) {
          safeReplacedJson.subItem[0].localRect[k] = safeReplacedJson.localRect[k]
        }
        safeReplacedJson.subItem[0].rotationPos = safeReplacedJson.rotationPos
        //修改O位置
        for (let k = 0; k < safeReplacedJson.subItem[1].localRect.length; k++) {
          safeReplacedJson.subItem[1].localRect[k].x =
            HmiJson.document.elements[2].subItem[1].localRect[k].x + 50 * (i - 2)
          safeReplacedJson.subItem[1].localRect[k].y =
            HmiJson.document.elements[2].subItem[1].localRect[k].y + 40 * (j - 2)
        }
        safeReplacedJson.subItem[1].rotationPos.x =
          HmiJson.document.elements[2].subItem[1].rotationPos.x + 50 * (i - 2)
        safeReplacedJson.subItem[1].rotationPos.y =
          HmiJson.document.elements[2].subItem[1].rotationPos.y + 40 * (j - 2)
        //修改X位置
        for (let k = 0; k < safeReplacedJson.subItem[2].localRect.length; k++) {
          safeReplacedJson.subItem[2].localRect[k].x =
            HmiJson.document.elements[2].subItem[2].localRect[k].x + 50 * (i - 2)
          safeReplacedJson.subItem[2].localRect[k].y =
            HmiJson.document.elements[2].subItem[2].localRect[k].y + 40 * (j - 2)
        }
        safeReplacedJson.subItem[2].rotationPos.x =
          HmiJson.document.elements[2].subItem[2].rotationPos.x + 50 * (i - 2)
        safeReplacedJson.subItem[2].rotationPos.y =
          HmiJson.document.elements[2].subItem[2].rotationPos.y + 40 * (j - 2)
        emptyElements.push(safeReplacedJson)
      } else {
        // 判断当前单元格是否为"关"
        const safeReplacedJson = JSON.parse(JSON.stringify(HmiJson.document.elements[3]))
        //修改属性2，阀门名
        safeReplacedJson.symbolInfo[1].propertyDefault = data[1][j]
        safeReplacedJson.symbolInfo[1].propertyDefaultIndex = data[1][j]
        safeReplacedJson.subItem[1].DynaArray[1].Conditions[0].LeftValue = data[1][j]
        safeReplacedJson.subItem[1].DynaArray[1].Conditions[1].LeftValue = data[1][j]
        safeReplacedJson.subItem[2].DynaArray[1].Conditions[0].LeftValue = data[1][j]
        safeReplacedJson.subItem[2].DynaArray[1].Conditions[1].LeftValue = data[1][j]
        //修改属性3，步点名
        safeReplacedJson.symbolInfo[2].propertyDefault = data[1][0]
        safeReplacedJson.symbolInfo[2].propertyDefaultIndex = data[1][0]
        safeReplacedJson.subItem[1].DynaArray[0].Conditions[0].LeftValue = data[1][0]
        safeReplacedJson.subItem[1].DynaArray[0].Conditions[0].RightValue = Number(
          data[i][0].slice(1)
        )
        safeReplacedJson.subItem[2].DynaArray[0].Conditions[0].LeftValue = data[1][0]
        safeReplacedJson.subItem[2].DynaArray[0].Conditions[0].RightValue = Number(
          data[i][0].slice(1)
        )
        //修改属性4，步号 无关联属性
        safeReplacedJson.symbolInfo[3].propertyDefault = Number(data[i][0].slice(1))
        safeReplacedJson.symbolInfo[3].propertyDefaultIndex = Number(data[i][0].slice(1))
        //修改组合位置
        for (let k = 0; k < safeReplacedJson.localRect.length; k++) {
          safeReplacedJson.localRect[k].x =
            HmiJson.document.elements[3].localRect[k].x + 50 * (i - 2)
          safeReplacedJson.localRect[k].y =
            HmiJson.document.elements[3].localRect[k].y + 40 * (j - 2)
        }
        safeReplacedJson.rotationPos.x = HmiJson.document.elements[3].rotationPos.x + 50 * (i - 2)
        safeReplacedJson.rotationPos.y = HmiJson.document.elements[3].rotationPos.y + 40 * (j - 2)
        //修改矩形位置
        for (let k = 0; k < safeReplacedJson.subItem[0].localRect.length; k++) {
          safeReplacedJson.subItem[0].localRect[k] = safeReplacedJson.localRect[k]
        }
        safeReplacedJson.subItem[0].rotationPos = safeReplacedJson.rotationPos
        //修改O位置
        for (let k = 0; k < safeReplacedJson.subItem[1].localRect.length; k++) {
          safeReplacedJson.subItem[1].localRect[k].x =
            HmiJson.document.elements[3].subItem[1].localRect[k].x + 50 * (i - 2)
          safeReplacedJson.subItem[1].localRect[k].y =
            HmiJson.document.elements[3].subItem[1].localRect[k].y + 40 * (j - 2)
        }
        safeReplacedJson.subItem[1].rotationPos.x =
          HmiJson.document.elements[3].subItem[1].rotationPos.x + 50 * (i - 2)
        safeReplacedJson.subItem[1].rotationPos.y =
          HmiJson.document.elements[3].subItem[1].rotationPos.y + 40 * (j - 2)
        //修改X位置
        for (let k = 0; k < safeReplacedJson.subItem[2].localRect.length; k++) {
          safeReplacedJson.subItem[2].localRect[k].x =
            HmiJson.document.elements[3].subItem[2].localRect[k].x + 50 * (i - 2)
          safeReplacedJson.subItem[2].localRect[k].y =
            HmiJson.document.elements[3].subItem[2].localRect[k].y + 40 * (j - 2)
        }
        safeReplacedJson.subItem[2].rotationPos.x =
          HmiJson.document.elements[3].subItem[2].rotationPos.x + 50 * (i - 2)
        safeReplacedJson.subItem[2].rotationPos.y =
          HmiJson.document.elements[3].subItem[2].rotationPos.y + 40 * (j - 2)
        emptyElements.push(safeReplacedJson)
      }
    }
  }
  // ************************添加开关量********************************
  // 从第二行第DS_index列开始扫描
  for (let i = 2; i < data.length; i++) {
    // console.log('A', DS_index, data[i].length)
    if (DS_index + 1 < data[i].length) {
      for (let j = DS_index + 1; j < data[i].length; j++) {
        if (5 < data[i][j].length) {
          // console.log('A', data[i][j])
          const safeReplacedJson = JSON.parse(JSON.stringify(HmiJson.document.elements[5]))
          //修改属性2，开关量
          safeReplacedJson.symbolInfo[1].propertyDefault = data[i][j]
          safeReplacedJson.symbolInfo[1].propertyDefaultIndex = data[i][j]
          safeReplacedJson.DynaArray[0].Pars[3].TagName = data[i][j]
          safeReplacedJson.subItem[1].DynaArray[1].Conditions[0].LeftValue = data[i][j]
          safeReplacedJson.subItem[2].DynaArray[1].Conditions[0].LeftValue = data[i][j]
          //修改属性3，步点名
          safeReplacedJson.symbolInfo[2].propertyDefault = data[1][0]
          safeReplacedJson.symbolInfo[2].propertyDefaultIndex = data[1][0]
          safeReplacedJson.subItem[1].DynaArray[0].Conditions[0].LeftValue = data[1][0]
          safeReplacedJson.subItem[1].DynaArray[0].Conditions[0].RightValue = Number(
            data[i][0].slice(1)
          )
          safeReplacedJson.subItem[2].DynaArray[0].Conditions[0].LeftValue = data[1][0]
          safeReplacedJson.subItem[2].DynaArray[0].Conditions[0].RightValue = Number(
            data[i][0].slice(1)
          )
          //修改属性4，步号 无关联属性
          safeReplacedJson.symbolInfo[3].propertyDefault = Number(data[i][0].slice(1))
          safeReplacedJson.symbolInfo[3].propertyDefaultIndex = Number(data[i][0].slice(1))
          //修改组合位置
          for (let k = 0; k < safeReplacedJson.localRect.length; k++) {
            safeReplacedJson.localRect[k].x =
              HmiJson.document.elements[5].localRect[k].x + 50 * (i - 2)
            safeReplacedJson.localRect[k].y =
              HmiJson.document.elements[5].localRect[k].y + 40 * (j - 2)
          }
          safeReplacedJson.rotationPos.x = HmiJson.document.elements[5].rotationPos.x + 50 * (i - 2)
          safeReplacedJson.rotationPos.y = HmiJson.document.elements[5].rotationPos.y + 40 * (j - 2)
          //修改矩形位置
          for (let k = 0; k < safeReplacedJson.subItem[0].localRect.length; k++) {
            safeReplacedJson.subItem[0].localRect[k] = safeReplacedJson.localRect[k]
          }
          safeReplacedJson.subItem[0].rotationPos = safeReplacedJson.rotationPos
          //修改O位置
          for (let k = 0; k < safeReplacedJson.subItem[1].localRect.length; k++) {
            safeReplacedJson.subItem[1].localRect[k].x =
              HmiJson.document.elements[5].subItem[1].localRect[k].x + 50 * (i - 2)
            safeReplacedJson.subItem[1].localRect[k].y =
              HmiJson.document.elements[5].subItem[1].localRect[k].y + 40 * (j - 2)
          }
          safeReplacedJson.subItem[1].rotationPos.x =
            HmiJson.document.elements[5].subItem[1].rotationPos.x + 50 * (i - 2)
          safeReplacedJson.subItem[1].rotationPos.y =
            HmiJson.document.elements[5].subItem[1].rotationPos.y + 40 * (j - 2)
          //修改X位置
          for (let k = 0; k < safeReplacedJson.subItem[2].localRect.length; k++) {
            safeReplacedJson.subItem[2].localRect[k].x =
              HmiJson.document.elements[5].subItem[2].localRect[k].x + 50 * (i - 2)
            safeReplacedJson.subItem[2].localRect[k].y =
              HmiJson.document.elements[5].subItem[2].localRect[k].y + 40 * (j - 2)
          }
          safeReplacedJson.subItem[2].rotationPos.x =
            HmiJson.document.elements[5].subItem[2].rotationPos.x + 50 * (i - 2)
          safeReplacedJson.subItem[2].rotationPos.y =
            HmiJson.document.elements[5].subItem[2].rotationPos.y + 40 * (j - 2)
          emptyElements.push(safeReplacedJson)
        }
      }
    }
  }
  // console.log(emptyElements)
  return emptyElements
}
