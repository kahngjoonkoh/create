// Let Diesel Generators engines burn Crafts & Additions bioethanol (their fuel type reads #c:ethanol).
ServerEvents.tags('fluid', event => {
  event.add('c:ethanol', ['createaddition:bioethanol', 'createaddition:flowing_bioethanol'])
})
